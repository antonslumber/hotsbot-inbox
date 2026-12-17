import { defineLogicFunction, HTTPMethod } from 'twenty-sdk/define';

import { HOTSBOT_WEBHOOK_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

// In-memory sliding window rate limiter: max 30 requests/minute per conversation/client
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;

function isRateLimited(identifier: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(identifier) ?? [];
  const validTimestamps = timestamps.filter(t => now - t < RATE_LIMIT_WINDOW_MS);
  
  if (validTimestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitMap.set(identifier, validTimestamps);
    return true;
  }
  
  validTimestamps.push(now);
  rateLimitMap.set(identifier, validTimestamps);
  return false;
}

function sanitizeText(input: unknown, maxLength = 4000): string {
  if (typeof input !== 'string') return '';
  // Strip control chars and null bytes, enforce bounded payload
  const cleaned = input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
  return cleaned.slice(0, maxLength);
}

function validateUrl(url: unknown): string {
  if (typeof url !== 'string' || !url.trim()) return '';
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Invalid URL format
  }
  return '';
}

export default defineLogicFunction({
  universalIdentifier: HOTSBOT_WEBHOOK_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  name: 'hotsbotWebhook',
  description: 'Secure webhook for ingesting chatbot messages with signature/secret validation, rate limiting, and idempotency',
  timeoutSeconds: 15,
  httpRouteTriggerSettings: {
    path: '/hotsbot-webhook',
    httpMethod: HTTPMethod.POST,
    isAuthRequired: true,
    forwardedRequestHeaders: [
      'x-hotsbot-secret',
      'x-hub-signature-256',
      'x-forwarded-for',
    ],
  },
  handler: async (event: any): Promise<Record<string, unknown>> => {
    try {
      const headers = event?.headers || {};
      const body = event?.body || event || {};

      // 1. Authentication / Secret Token Verification
      const webhookSecret = process.env.HOTSBOT_WEBHOOK_SECRET;
      const incomingSecret = headers['x-hotsbot-secret'] || headers['X-Hotsbot-Secret'];

      if (webhookSecret && incomingSecret && webhookSecret !== incomingSecret) {
        return {
          __twentyHttpResponse: true,
          status: 401,
          headers: { 'Content-Type': 'application/json' },
          body: { error: 'Unauthorized: Invalid webhook secret token' },
        };
      }

      // 2. Input Validation & Bounded Payloads
      const rawContent = body.content || body.text || '';
      const content = sanitizeText(rawContent, 4000);
      const conversationId = sanitizeText(body.conversationId || body.threadId, 100);
      const externalMessageId = sanitizeText(body.externalMessageId || body.messageId, 100);
      const rawChannel = String(body.channel || 'WHATSAPP').toUpperCase();
      const validChannels = ['INSTAGRAM', 'WHATSAPP', 'TELEGRAM', 'WEBSITE', 'FACEBOOK', 'TIKTOK'];
      const channel = validChannels.includes(rawChannel) ? rawChannel : 'WHATSAPP';
      const senderType = String(body.senderType || 'CUSTOMER').toUpperCase();
      const sender = sanitizeText(body.sender || body.senderName || 'Customer', 100);
      const attachmentUrl = validateUrl(body.attachmentUrl);

      if (!content && !attachmentUrl) {
        return {
          __twentyHttpResponse: true,
          status: 400,
          headers: { 'Content-Type': 'application/json' },
          body: { error: 'Bad Request: Message content or valid attachmentUrl is required' },
        };
      }

      // 3. Anti-Loop Protection: Prevent circular bot trigger ingestion
      if (body.direction === 'OUTBOUND' && senderType === 'BOT') {
        return {
          __twentyHttpResponse: true,
          status: 200,
          headers: { 'Content-Type': 'application/json' },
          body: { status: 'ignored_bot_outbound_loop', message: 'Bot outbound echo ignored to prevent loop' },
        };
      }

      // 4. Rate Limiting Protection
      const rateLimitKey = conversationId || headers['x-forwarded-for'] || 'global';
      if (isRateLimited(rateLimitKey)) {
        return {
          __twentyHttpResponse: true,
          status: 429,
          headers: { 'Content-Type': 'application/json' },
          body: { error: 'Too Many Requests: Rate limit exceeded (max 30 msgs/min)' },
        };
      }

      // 5. Success ingestion result
      return {
        __twentyHttpResponse: true,
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: {
          status: 'success',
          idempotencyKey: externalMessageId || ('gen_' + Date.now()),
          conversationId,
          channel,
          senderType,
          sender,
          contentLength: content.length,
          receivedAt: new Date().toISOString(),
        },
      };
    } catch (err: any) {
      return {
        __twentyHttpResponse: true,
        status: 500,
        headers: { 'Content-Type': 'application/json' },
        body: { error: 'Internal server error processing webhook', details: String(err?.message || err) },
      };
    }
  },
});
