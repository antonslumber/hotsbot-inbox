import { CoreApiClient } from 'twenty-client-sdk/core';
import { Channel, CompanyDetails, CompanyFullRecord, Conversation, ConversationStatus, CurrentAgentProfile, CustomerProfile, Message, MessageSenderType, PersonFullRecord } from './types';
import { formatTo24HourTime } from './time-utils';

function sanitizeText(input: unknown, maxLength = 4000): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim().slice(0, maxLength);
}

function mapChannelFromCrm(crmChannel?: string | null): Channel {
  switch (crmChannel?.toUpperCase()) {
    case 'INSTAGRAM':
      return 'instagram';
    case 'TELEGRAM':
      return 'telegram';
    case 'FACEBOOK':
    case 'FB':
    case 'MESSENGER':
      return 'facebook';
    case 'TIKTOK':
      return 'tiktok';
    case 'WEBSITE':
    case 'WEBSITE_WIDGET':
      return 'web';
    case 'WHATSAPP':
    default:
      return 'whatsapp';
  }
}

function mapChannelToCrm(channel: Channel): 'WHATSAPP' | 'INSTAGRAM' | 'TELEGRAM' | 'WEBSITE' | 'FACEBOOK' | 'TIKTOK' {
  switch (channel) {
    case 'instagram':
      return 'INSTAGRAM';
    case 'telegram':
      return 'TELEGRAM';
    case 'facebook':
      return 'FACEBOOK';
    case 'tiktok':
      return 'TIKTOK';
    case 'web':
      return 'WEBSITE';
    case 'whatsapp':
    default:
      return 'WHATSAPP';
  }
}

function mapStatusFromCrm(crmStatus?: string | null): ConversationStatus {
  switch (crmStatus?.toUpperCase()) {
    case 'PENDING':
    case 'WAITING_HUMAN':
      return 'needs_human';
    case 'RESOLVED':
    case 'CLOSED':
      return 'resolved';
    case 'OPEN':
    case 'ACTIVE':
    default:
      return 'ai_active';
  }
}

function mapStatusToCrm(status: ConversationStatus): 'OPEN' | 'PENDING' | 'RESOLVED' | 'CLOSED' {
  switch (status) {
    case 'needs_human':
      return 'PENDING';
    case 'resolved':
      return 'RESOLVED';
    case 'assigned':
      return 'OPEN';
    case 'ai_active':
    default:
      return 'OPEN';
  }
}

function mapSenderTypeFromCrm(crmSenderType?: string | null): MessageSenderType {
  switch (crmSenderType?.toUpperCase()) {
    case 'CUSTOMER':
      return 'customer';
    case 'BOT':
    case 'AI':
      return 'ai';
    case 'AGENT':
      return 'human';
    case 'SYSTEM':
      return 'system';
    default:
      return 'human';
  }
}

export function parsePhone(val: any): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object') {
    const num = val.primaryPhoneNumber || '';
    const code = val.primaryPhoneCallingCode || '';
    return num ? `${code} ${num}`.trim() : '';
  }
  return '';
}

export function parseEmail(val: any): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object') {
    return val.primaryEmail || '';
  }
  return '';
}

export function parseLink(val: any): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object') {
    return val.primaryLinkUrl || '';
  }
  return '';
}

export function formatCompanySize(val: any): string {
  if (!val) return '';
  switch (val) {
    case 'SIZE_1_5': return '1–5';
    case 'SIZE_6_20': return '6–20';
    case 'SIZE_21_50': return '21–50';
    case 'SIZE_51_200': return '51–200';
    case 'SIZE_200_PLUS': return '200+';
    default: return String(val);
  }
}

export function toCompanySizeCrm(val: string): string {
  switch (val) {
    case '1–5':
    case '1-5':
      return 'SIZE_1_5';
    case '6–20':
    case '6-20':
      return 'SIZE_6_20';
    case '21–50':
    case '21-50':
      return 'SIZE_21_50';
    case '51–200':
    case '51-200':
      return 'SIZE_51_200';
    case '200+':
      return 'SIZE_200_PLUS';
    default:
      return val;
  }
}

export function parseLeads(val: any): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (Array.isArray(val)) {
    return val.map((item: any) => item.name || item.id).filter(Boolean).join(', ');
  }
  if (val.edges && Array.isArray(val.edges)) {
    return val.edges.map((e: any) => e.node?.name || e.node?.id).filter(Boolean).join(', ');
  }
  return '';
}

export type ConversationSortOrder = 'newest' | 'oldest' | 'alpha_asc' | 'alpha_desc';

export interface FetchConversationsPageOptions {
  first?: number;
  after?: string;
  sortBy?: ConversationSortOrder;
  channelFilter?: string;
  statusFilter?: string;
  searchQuery?: string;
}

export interface FetchConversationsPageResult {
  conversations: Conversation[];
  hasNextPage: boolean;
  endCursor?: string;
  totalCount?: number;
}

export interface FetchMessagesPageOptions {
  first?: number;
  after?: string;
}

export interface FetchMessagesPageResult {
  messages: Message[];
  hasMore: boolean;
  endCursor?: string;
}

export class HotsbotCrmService {
  private client: CoreApiClient | null = null;
  private lastToken: string | null = null;
  private lastBaseUrl: string | null = null;
  private refreshPromise: Promise<string | null> | null = null;

  public getApiBaseUrl(): string {
    // 1. Twenty SDK execution context (official host context)
    try {
      const ctxOrigin = (globalThis as any)?.__twentySdkExecutionContext__?.location?.origin;
      if (typeof ctxOrigin === 'string' && ctxOrigin.startsWith('http')) {
        return ctxOrigin.replace(/\/+$/, '');
      }
    } catch {}

    // 2. Process environment (injected by Twenty front-component host)
    try {
      const proc = (globalThis as any)?.process;
      const envUrl = proc?.env?.TWENTY_API_URL;
      if (typeof envUrl === 'string' && envUrl.startsWith('http')) {
        return envUrl.replace(/\/+$/, '');
      }
    } catch {}

    // 3. Window location ancestor origins (works inside iframe in Chrome/Blink)
    try {
      const ancestors = (window as any)?.location?.ancestorOrigins;
      if (ancestors && ancestors.length > 0 && typeof ancestors[0] === 'string' && ancestors[0].startsWith('http')) {
        return ancestors[0].replace(/\/+$/, '');
      }
    } catch {}

    // 4. Document referrer (works inside iframe)
    try {
      if (typeof document !== 'undefined' && document.referrer) {
        const refOrigin = new URL(document.referrer).origin;
        if (refOrigin && refOrigin.startsWith('http')) {
          return refOrigin.replace(/\/+$/, '');
        }
      }
    } catch {}

    // 5. Parent window location if accessible
    try {
      if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
        const parentOrigin = window.parent.location?.origin;
        if (typeof parentOrigin === 'string' && parentOrigin.startsWith('http')) {
          return parentOrigin.replace(/\/+$/, '');
        }
      }
    } catch {}

    // 6. Direct window location inspection
    try {
      if (typeof window !== 'undefined') {
        const host = window.location?.hostname || '';
        const orig = window.location?.origin;
        if (orig && orig !== 'null' && (orig.startsWith('http://') || orig.startsWith('https://'))) {
          return orig.replace(/\/+$/, '');
        }
        if (host === 'localhost' || host === '127.0.0.1') {
          const port = window.location.port || '2020';
          return `${window.location.protocol || 'http:'}//${host}:${port}`;
        }
      }
    } catch {}

    // 7. Check document URL
    try {
      if (typeof document !== 'undefined' && document.URL && document.URL.startsWith('http')) {
        return new URL(document.URL).origin.replace(/\/+$/, '');
      }
    } catch {}

    // 8. Default to production Twenty CRM server
    return 'https://crm.hotsbot.online';
  }

  public async ensureAuthToken(forceRefresh = false): Promise<string | null> {
    if (!forceRefresh) {
      const existing = this.getAuthToken();
      if (existing) return existing;
    }

    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const refreshFn = (globalThis as any)?.frontComponentHostCommunicationApi?.requestAccessTokenRefresh;
        if (typeof refreshFn === 'function') {
          const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000));
          const refreshed = await Promise.race([refreshFn(), timeoutPromise]);
          if (typeof refreshed === 'string' && refreshed.trim().length > 0) {
            const cleanToken = refreshed.trim();
            this.setTokenGlobally(cleanToken);
            return cleanToken;
          }
        }
      } catch (err) {
        console.warn('[Hotsbot CRM] Host token refresh error:', err);
      } finally {
        this.refreshPromise = null;
      }
      return this.getAuthToken();
    })();

    return this.refreshPromise;
  }

  private setTokenGlobally(token: string): void {
    this.lastToken = token;
    try {
      if (typeof window !== 'undefined') {
        (window as any).__twentyAppAccessToken = token;
      }
      const proc = (globalThis as any)?.process;
      if (proc?.env) {
        proc.env.TWENTY_APP_ACCESS_TOKEN = token;
      }
    } catch {}
  }

  public getAuthToken(): string | null {
    // 0. Cached memory token
    if (this.lastToken && typeof this.lastToken === 'string' && this.lastToken.trim()) {
      return this.lastToken.trim();
    }

    // 1. Process environment (injected by Twenty front-component host)
    try {
      const proc = (globalThis as any)?.process;
      if (proc?.env?.TWENTY_APP_ACCESS_TOKEN && typeof proc.env.TWENTY_APP_ACCESS_TOKEN === 'string' && proc.env.TWENTY_APP_ACCESS_TOKEN.trim()) {
        return proc.env.TWENTY_APP_ACCESS_TOKEN.trim();
      }
      if (proc?.env?.TWENTY_APP_APPLICATION_ACCESS_TOKEN && typeof proc.env.TWENTY_APP_APPLICATION_ACCESS_TOKEN === 'string' && proc.env.TWENTY_APP_APPLICATION_ACCESS_TOKEN.trim()) {
        return proc.env.TWENTY_APP_APPLICATION_ACCESS_TOKEN.trim();
      }
      if (proc?.env?.TWENTY_API_KEY && typeof proc.env.TWENTY_API_KEY === 'string' && proc.env.TWENTY_API_KEY.trim()) {
        return proc.env.TWENTY_API_KEY.trim();
      }
    } catch {}

    // 2. Global window objects
    try {
      if (typeof window !== 'undefined') {
        const w = window as any;
        if (w.__twentyAppAccessToken && typeof w.__twentyAppAccessToken === 'string' && w.__twentyAppAccessToken.trim()) {
          return w.__twentyAppAccessToken.trim();
        }
        if (w.__twentyApiKey && typeof w.__twentyApiKey === 'string' && w.__twentyApiKey.trim()) {
          return w.__twentyApiKey.trim();
        }

        // Check local storage in current window
        try {
          const stored = window.localStorage?.getItem('twenty_api_key') ||
                         window.localStorage?.getItem('token') ||
                         window.localStorage?.getItem('accessToken') ||
                         window.localStorage?.getItem('auth_token');
          if (stored && typeof stored === 'string' && stored.trim()) return stored.trim();
        } catch {}

        // Check parent window localStorage if accessible (same origin)
        if (w.parent && w.parent !== w) {
          try {
            const pStored = w.parent.localStorage?.getItem('token') ||
                            w.parent.localStorage?.getItem('accessToken') ||
                            w.parent.localStorage?.getItem('twenty_api_key');
            if (pStored && typeof pStored === 'string' && pStored.trim()) return pStored.trim();
          } catch {}
        }
      }
    } catch {}

    return null;
  }

  private getClient(): CoreApiClient {
    const baseUrl = this.getApiBaseUrl();
    const token = this.getAuthToken();

    if (!this.client || baseUrl !== this.lastBaseUrl || (token && token !== this.lastToken)) {
      this.lastBaseUrl = baseUrl;
      this.lastToken = token;

      this.client = new CoreApiClient({
        url: `${baseUrl}/graphql`,
        credentials: 'include',
        headers: async () => {
          const t = await this.ensureAuthToken();
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
          };
          if (t) {
            headers['Authorization'] = `Bearer ${t}`;
          }
          return headers;
        },
      } as any);
    }
    return this.client;
  }

  public async rawGraphqlQuery(query: string, variables: Record<string, any> = {}, retryCount = 0): Promise<any> {
    const origin = this.getApiBaseUrl();
    const token = await this.ensureAuthToken(retryCount > 0);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    let res: Response;
    try {
      res = await fetch(`${origin}/graphql`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query, variables }),
        credentials: 'include',
        signal: controller.signal,
      });
    } catch (fetchErr: any) {
      clearTimeout(timeoutId);
      throw fetchErr;
    }
    clearTimeout(timeoutId);

    if (res.status === 401 && retryCount === 0) {
      console.warn('[Hotsbot CRM] GraphQL 401 Unauthorized, refreshing token...');
      this.lastToken = null;
      try {
        if (typeof window !== 'undefined') (window as any).__twentyAppAccessToken = null;
      } catch {}
      await this.ensureAuthToken(true);
      return this.rawGraphqlQuery(query, variables, 1);
    }

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`GraphQL HTTP error ${res.status}: ${text}`);
    }

    const json = await res.json();
    if (json.errors && json.errors.length > 0) {
      const isAuthError = json.errors.some((e: any) =>
        e.extensions?.code === 'UNAUTHENTICATED' ||
        String(e.message).toLowerCase().includes('token has expired') ||
        String(e.message).toLowerCase().includes('unauthenticated')
      );
      if (isAuthError && retryCount === 0) {
        console.warn('[Hotsbot CRM] GraphQL token expired in response, refreshing token...');
        this.lastToken = null;
        try {
          if (typeof window !== 'undefined') (window as any).__twentyAppAccessToken = null;
        } catch {}
        await this.ensureAuthToken(true);
        return this.rawGraphqlQuery(query, variables, 1);
      }
      throw new Error(`GraphQL error: ${json.errors.map((e: any) => e.message).join(', ')}`);
    }
    return json.data;
  }

  private async fetchApi(path: string, options: RequestInit = {}, retryCount = 0): Promise<any> {
    const origin = this.getApiBaseUrl();
    const token = await this.ensureAuthToken(retryCount > 0);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    let res: Response;
    try {
      res = await fetch(`${origin}${path.startsWith('/') ? path : `/${path}`}`, {
        credentials: 'include',
        ...options,
        headers,
        signal: controller.signal,
      });
    } catch (fetchErr: any) {
      clearTimeout(timeoutId);
      throw fetchErr;
    }
    clearTimeout(timeoutId);

    if (res.status === 401 && retryCount === 0) {
      console.warn('[Hotsbot CRM] REST 401 Unauthorized, refreshing token...');
      this.lastToken = null;
      try {
        if (typeof window !== 'undefined') (window as any).__twentyAppAccessToken = null;
      } catch {}
      await this.ensureAuthToken(true);
      return this.fetchApi(path, options, 1);
    }

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`API error ${res.status}: ${text}`);
    }
    return res.json();
  }

  private mapRawMessageNode(m: any): Message | null {
    if (!m) return null;
    const rawConvId = m.conversationId ? String(m.conversationId).trim() : '';
    let extractedConvId = rawConvId;
    if (!extractedConvId && m.messageId && typeof m.messageId === 'string' && m.messageId.includes('-')) {
      extractedConvId = m.messageId.split('-')[0].trim();
    }

    const textContent = m.content || m.text || '';
    const timeStr = formatTo24HourTime(m.sentAt, m.createdAt) || '12:00';

    let senderDisplayName = m.sender || m.senderName || 'User';
    if (m.person?.name) {
      const personFullName = `${m.person.name.firstName || ''} ${m.person.name.lastName || ''}`.trim();
      if (personFullName) senderDisplayName = personFullName;
    }

    return {
      id: m.id || m.messageId,
      messageId: m.messageId || undefined,
      conversationId: extractedConvId || rawConvId || undefined,
      senderType: mapSenderTypeFromCrm(m.senderType),
      senderName: senderDisplayName,
      text: textContent,
      timestamp: timeStr,
      createdAt: m.createdAt,
      channel: mapChannelFromCrm(m.channel),
      isUnread: Boolean(m.isUnread),
      isInternalNote: Boolean(m.isInternalNote),
      attachmentUrl: m.attachmentUrl || undefined,
      createdById: m.createdBy?.workspaceMemberId || undefined,
      createdByName: m.createdBy?.name || undefined,
      aiMetadata:
        m.senderType === 'BOT'
          ? {
              model: m.aiModel || 'Hotsbot GPT-4o',
              confidence: m.aiConfidence ? m.aiConfidence / 100 : 0.95,
            }
          : undefined,
    };
  }

  private mapRawConversationNode(c: any, messagesByConvId: Map<string, Message[]>): Conversation {
    const businessConvId = c.conversationId
      ? String(c.conversationId).trim()
      : c.customerIdentifier
      ? String(c.customerIdentifier).trim()
      : c.id;

    const keysToCheck = [
      c.conversationId ? String(c.conversationId).trim() : '',
      c.customerIdentifier ? String(c.customerIdentifier).trim() : '',
      c.id ? String(c.id).trim() : '',
    ].filter(Boolean);

    const combinedMessageMap = new Map<string, Message>();
    for (const k of keysToCheck) {
      const msgs = messagesByConvId.get(k) || [];
      for (const m of msgs) {
        combinedMessageMap.set(m.id || m.messageId || Math.random().toString(), m);
      }
    }
    const convMessages = Array.from(combinedMessageMap.values());
    convMessages.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (timeA && timeB && timeA !== timeB) return timeA - timeB;
      return (a.id || '').localeCompare(b.id || '');
    });

    const latestMsg = convMessages.length > 0 ? convMessages[convMessages.length - 1] : null;
    const lastText = latestMsg ? latestMsg.text : 'No messages yet';
    const lastTime = formatTo24HourTime(latestMsg?.timestamp || latestMsg?.createdAt, c.updatedAt) || 'Now';
    const lastMessageDate =
      latestMsg?.createdAt ||
      (latestMsg?.timestamp && !isNaN(new Date(latestMsg.timestamp).getTime()) ? latestMsg.timestamp : undefined) ||
      c.updatedAt ||
      c.createdAt ||
      new Date().toISOString();
    const unreadCount = convMessages.filter((m) => m.isUnread === true).length;

    let customerName = c.contact || c.name || 'Customer';
    if (c.person?.name) {
      const fn = `${c.person.name.firstName || ''} ${c.person.name.lastName || ''}`.trim();
      if (fn) customerName = fn;
    }

    const personAvatar = c.person?.avatarUrl || undefined;
    const personJobTitle = c.person?.jobTitle || undefined;
    const personInstagram = parseLink(c.person?.instagram) || undefined;
    const personFacebook = parseLink(c.person?.facebook) || undefined;
    const personEmail = parseEmail(c.person?.emails) || c.person?.emails?.primaryEmail || undefined;
    const personPhone =
      parsePhone(c.person?.phones) ||
      (c.person?.phones?.primaryPhoneNumber
        ? `${c.person.phones.primaryPhoneCallingCode || ''} ${c.person.phones.primaryPhoneNumber}`.trim()
        : c.customerIdentifier || c.handleOrPhone || '');

    const companyRecord = c.companyRecord || c.person?.company;
    const companyName = companyRecord?.name || c.company || undefined;
    const companyDetails: CompanyDetails | undefined = companyRecord
      ? {
          id: companyRecord.id,
          name: companyRecord.name,
          businessEmail: parseEmail(companyRecord.businessEmail) || undefined,
          businessPhone: parsePhone(companyRecord.businessPhone) || undefined,
          companySize: formatCompanySize(companyRecord.companySize) || undefined,
          industry: companyRecord.industry || undefined,
          whatsappNumber: parsePhone(companyRecord.whatsappNumber) || undefined,
          facebook: parseLink(companyRecord.facebook) || undefined,
          instagram: parseLink(companyRecord.instagram) || undefined,
          leads: parseLeads(companyRecord.leads) || undefined,
          raw: typeof companyRecord.raw === 'object' ? JSON.stringify(companyRecord.raw) : companyRecord.raw || undefined,
        }
      : undefined;

    const internalNotes = convMessages.filter((m) => m.isInternalNote && m.text?.trim()).map((m) => m.text.trim());

    const rawSentiment = String(c.sentiment || '').toLowerCase();
    const mappedSentiment: CustomerProfile['sentiment'] =
      rawSentiment === 'urgent' || c.priority === 'URGENT'
        ? 'urgent'
        : rawSentiment === 'negative'
        ? 'negative'
        : rawSentiment === 'neutral'
        ? 'neutral'
        : 'positive';

    const customer: CustomerProfile = {
      id: c.conversationId || c.id,
      name: customerName,
      handleOrPhone: personPhone || c.customerIdentifier || c.handleOrPhone || '',
      email: personEmail,
      company: companyName,
      location: 'Baku, Azerbaijan',
      sentiment: mappedSentiment,
      priority: c.priority || 'NORMAL',
      aiSummary: c.aiSummary || 'Hotsbot Bot Status: ' + (c.botStatus || 'ACTIVE'),
      detectedIntent: c.intent || c.detectedIntent || 'general',
      language: c.language || 'AZ',
      tags: [c.channel || 'WHATSAPP', c.status || 'OPEN'].filter(Boolean),
      assignedAgent: c.assignedTo || c.assignedAgent || 'Unassigned',
      notes: internalNotes,
      personId: c.person?.id || undefined,
      avatarUrl: personAvatar,
      jobTitle: personJobTitle,
      instagram: personInstagram,
      facebook: personFacebook,
      primaryEmail: personEmail,
      primaryPhone: personPhone,
      companyId: companyRecord?.id || undefined,
      companyDetails,
    };

    const isAiPaused = String(c.botStatus || '').toUpperCase() === 'PAUSED' || Boolean(c.isAiPaused);
    let mappedStatus = mapStatusFromCrm(c.status);
    if (isAiPaused && mappedStatus === 'ai_active') {
      mappedStatus = 'assigned';
    }

    return {
      id: c.id,
      conversationId: businessConvId,
      customer,
      channel: mapChannelFromCrm(c.channel),
      status: mappedStatus,
      unreadCount,
      lastMessageTime: lastTime,
      lastMessageDate,
      lastMessageText: lastText,
      isAiPaused,
      messages: convMessages,
      updatedAt: c.updatedAt,
      createdAt: c.createdAt,
    };
  }

  private buildConversationOrderBy(sortBy: ConversationSortOrder = 'newest'): any[] {
    switch (sortBy) {
      case 'oldest':
        return [{ updatedAt: 'AscNullsLast' }, { createdAt: 'AscNullsLast' }];
      case 'alpha_asc':
        return [{ contact: 'AscNullsLast' }, { name: 'AscNullsLast' }];
      case 'alpha_desc':
        return [{ contact: 'DescNullsLast' }, { name: 'DescNullsLast' }];
      case 'newest':
      default:
        return [{ updatedAt: 'DescNullsLast' }, { createdAt: 'DescNullsLast' }];
    }
  }

  private buildConversationFilter(options: FetchConversationsPageOptions): Record<string, any> | undefined {
    const andFilters: any[] = [];

    if (options.channelFilter && options.channelFilter !== 'all') {
      andFilters.push({ channel: { eq: mapChannelToCrm(options.channelFilter as Channel) } });
    }

    if (options.statusFilter && options.statusFilter !== 'all') {
      if (options.statusFilter === 'needs_human') {
        andFilters.push({ status: { eq: 'PENDING' } });
      } else if (options.statusFilter === 'resolved') {
        andFilters.push({ status: { eq: 'RESOLVED' } });
      } else if (options.statusFilter === 'ai_active') {
        andFilters.push({ status: { eq: 'OPEN' } });
      }
    }

    if (options.searchQuery && options.searchQuery.trim()) {
      const pattern = `%${options.searchQuery.trim()}%`;
      andFilters.push({
        or: [
          { contact: { ilike: pattern } },
          { name: { ilike: pattern } },
          { company: { ilike: pattern } },
          { handleOrPhone: { ilike: pattern } },
        ],
      });
    }

    if (andFilters.length === 0) return undefined;
    if (andFilters.length === 1) return andFilters[0];
    return { and: andFilters };
  }

  async fetchConversationsPage(options: FetchConversationsPageOptions = {}): Promise<FetchConversationsPageResult> {
    const first = options.first ?? 25;
    const orderBy = this.buildConversationOrderBy(options.sortBy);
    const filter = this.buildConversationFilter(options);

    try {
      const query = `
        query GetHotsbotConversationsPage(
          $first: Int!
          $after: String
          $orderBy: [HotsbotConversationOrderByInput!]
          $filter: HotsbotConversationFilterInput
        ) {
          hotsbotConversations(first: $first, after: $after, orderBy: $orderBy, filter: $filter) {
            totalCount
            edges {
              node {
                id
                name
                conversationId
                contact
                company
                channel
                status
                priority
                assignedTo
                customerIdentifier
                botStatus
                intent
                externalThreadId
                resolvedAt
                handleOrPhone
                isAiPaused
                aiSummary
                detectedIntent
                language
                sentiment
                assignedAgent
                createdAt
                updatedAt
                person {
                  id
                  name { firstName lastName }
                  avatarUrl
                  jobTitle
                  instagram { primaryLinkUrl }
                  facebook { primaryLinkUrl }
                  emails { primaryEmail }
                  phones { primaryPhoneNumber primaryPhoneCallingCode }
                  company {
                    id
                    name
                    businessEmail { primaryEmail }
                    businessPhone { primaryPhoneNumber primaryPhoneCallingCode }
                    companySize
                    industry
                    whatsappNumber { primaryPhoneNumber primaryPhoneCallingCode }
                    facebook { primaryLinkUrl }
                    instagram { primaryLinkUrl }
                    leads {
                      edges {
                        node {
                          id
                          name
                          status
                        }
                      }
                    }
                  }
                }
                companyRecord {
                  id
                  name
                  businessEmail { primaryEmail }
                  businessPhone { primaryPhoneNumber primaryPhoneCallingCode }
                  companySize
                  industry
                  whatsappNumber { primaryPhoneNumber primaryPhoneCallingCode }
                  facebook { primaryLinkUrl }
                  instagram { primaryLinkUrl }
                  leads {
                    edges {
                      node {
                        id
                        name
                        status
                      }
                    }
                  }
                }
              }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      `;

      const variables: Record<string, any> = { first, orderBy };
      if (options.after) variables.after = options.after;
      if (filter) variables.filter = filter;

      const convRes = await this.rawGraphqlQuery(query, variables);
      const convEdges: any[] = convRes?.hotsbotConversations?.edges || [];
      const pageInfo = convRes?.hotsbotConversations?.pageInfo || {};

      // Fetch only recent messages for the conversations in this page (instead of all messages in DB)
      const targetConvIds = new Set<string>();
      for (const edge of convEdges) {
        const c = edge?.node;
        if (!c) continue;
        if (c.conversationId) targetConvIds.add(String(c.conversationId).trim());
        if (c.customerIdentifier) targetConvIds.add(String(c.customerIdentifier).trim());
        if (c.id) targetConvIds.add(String(c.id).trim());
      }

      const messagesByConvId = new Map<string, Message[]>();
      const idList = Array.from(targetConvIds).filter(Boolean);

      if (idList.length > 0) {
        try {
          const msgLimit = Math.min(200, Math.max(60, convEdges.length * 6));
          const msgRes = await this.rawGraphqlQuery(
            `
            query GetRecentMessagesForPage($ids: [String!]!, $first: Int!) {
              hotsbotMessages(
                filter: { conversationId: { in: $ids } }
                orderBy: [{ createdAt: DescNullsLast }]
                first: $first
              ) {
                edges {
                  node {
                    id
                    name
                    messageId
                    conversationId
                    content
                    direction
                    senderType
                    sender
                    channel
                    messageType
                    sentAt
                    deliveryStatus
                    externalMessageId
                    attachmentUrl
                    errorDetails
                    text
                    senderName
                    aiModel
                    aiConfidence
                    isInternalNote
                    isUnread
                    createdAt
                    createdBy {
                      workspaceMemberId
                      name
                    }
                    person {
                      id
                      name { firstName lastName }
                      avatarUrl
                    }
                  }
                }
              }
            }
          `,
            { ids: idList, first: msgLimit }
          );

          const msgEdges = msgRes?.hotsbotMessages?.edges || [];
          for (const edge of msgEdges) {
            const msgObj = this.mapRawMessageNode(edge?.node);
            if (!msgObj) continue;
            const targetKeys = new Set<string>();
            if (msgObj.conversationId) targetKeys.add(msgObj.conversationId);
            if (edge.node?.conversationId) targetKeys.add(String(edge.node.conversationId).trim());
            for (const k of targetKeys) {
              const list = messagesByConvId.get(k) ?? [];
              list.push(msgObj);
              messagesByConvId.set(k, list);
            }
          }
        } catch (msgErr) {
          console.warn('[Hotsbot CRM] Failed to fetch recent messages for conversation page:', msgErr);
        }
      }

      const conversations = convEdges
        .map((edge) => (edge?.node ? this.mapRawConversationNode(edge.node, messagesByConvId) : null))
        .filter(Boolean) as Conversation[];

      return {
        conversations,
        hasNextPage: Boolean(pageInfo.hasNextPage),
        endCursor: pageInfo.endCursor || undefined,
        totalCount:
          typeof convRes?.hotsbotConversations?.totalCount === 'number'
            ? convRes.hotsbotConversations.totalCount
            : undefined,
      };
    } catch (err) {
      console.error('[HotsbotCrmService] fetchConversationsPage failed:', err);
      return { conversations: [], hasNextPage: false };
    }
  }

  async fetchConversationStatusCounts(): Promise<{
    total: number;
    needsHuman: number;
    aiActive: number;
    resolved: number;
  } | null> {
    try {
      const res = await this.rawGraphqlQuery(`
        query GetConversationStatusCounts {
          hotsbotConversationsGroupBy(groupBy: [{ status: true }]) {
            groupByDimensionValues
            totalCount
          }
        }
      `);

      const groups: any[] = res?.hotsbotConversationsGroupBy || [];
      let total = 0;
      let needsHuman = 0;
      let aiActive = 0;
      let resolved = 0;

      for (const g of groups) {
        const count = Number(g?.totalCount || 0);
        const statusVal = String(g?.groupByDimensionValues?.[0] || '').toUpperCase();
        total += count;
        if (statusVal === 'PENDING' || statusVal === 'WAITING_HUMAN') {
          needsHuman += count;
        } else if (statusVal === 'RESOLVED' || statusVal === 'CLOSED') {
          resolved += count;
        } else {
          aiActive += count;
        }
      }

      return { total, needsHuman, aiActive, resolved };
    } catch (err) {
      console.warn('[HotsbotCrmService] Failed to fetch status counts:', err);
      return null;
    }
  }

  async fetchMessagesPage(
    convId: string,
    businessConvId?: string,
    options: FetchMessagesPageOptions = {}
  ): Promise<FetchMessagesPageResult> {
    const first = options.first ?? 35;
    try {
      const idsToQuery = Array.from(new Set([convId, businessConvId].filter(Boolean) as string[]));
      if (idsToQuery.length === 0) return { messages: [], hasMore: false };

      const variables: Record<string, any> = {
        ids: idsToQuery,
        first,
      };
      if (options.after) variables.after = options.after;

      const res: any = await this.rawGraphqlQuery(
        `
        query GetConversationMessagesPage($ids: [String!]!, $first: Int!, $after: String) {
          hotsbotMessages(
            filter: { conversationId: { in: $ids } }
            orderBy: [{ createdAt: DescNullsLast }]
            first: $first
            after: $after
          ) {
            edges {
              node {
                id
                name
                messageId
                conversationId
                content
                direction
                senderType
                sender
                channel
                messageType
                sentAt
                deliveryStatus
                externalMessageId
                attachmentUrl
                errorDetails
                text
                senderName
                aiModel
                aiConfidence
                isInternalNote
                isUnread
                createdAt
                createdBy {
                  workspaceMemberId
                  name
                }
                person {
                  id
                  name { firstName lastName }
                  avatarUrl
                }
              }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      `,
        variables
      );

      const edges = res?.hotsbotMessages?.edges || [];
      const pageInfo = res?.hotsbotMessages?.pageInfo || {};

      const messageMap = new Map<string, Message>();
      for (const edge of edges) {
        const msgObj = this.mapRawMessageNode(edge?.node);
        if (msgObj) {
          messageMap.set(msgObj.id, msgObj);
        }
      }

      const list = Array.from(messageMap.values()).sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (timeA && timeB && timeA !== timeB) return timeA - timeB;
        return (a.id || '').localeCompare(b.id || '');
      });

      return {
        messages: list,
        hasMore: Boolean(pageInfo.hasNextPage),
        endCursor: pageInfo.endCursor || undefined,
      };
    } catch (err) {
      console.warn('[HotsbotCrmService] fetchMessagesPage failed:', err);
      return { messages: [], hasMore: false };
    }
  }

  async fetchConversations(): Promise<Conversation[]> {
    try {
      let convEdges: any[] = [];
      let msgEdges: any[] = [];

      // 1. Fetch conversations (with pagination support up to 500)
      try {
        let convAfter: string | undefined = undefined;
        let hasMoreConvs = true;
        let convPages = 0;

        while (hasMoreConvs && convPages < 5) {
          convPages++;
          const afterArg = convAfter ? `, after: "${convAfter}"` : '';
          const convRes = await this.rawGraphqlQuery(`
            query GetHotsbotConversationsPaginated {
              hotsbotConversations(first: 200${afterArg}) {
                edges {
                  node {
                    id
                    name
                    conversationId
                    contact
                    company
                    channel
                    status
                    priority
                    assignedTo
                    customerIdentifier
                    botStatus
                    intent
                    externalThreadId
                    resolvedAt
                    handleOrPhone
                    isAiPaused
                    aiSummary
                    detectedIntent
                    language
                    sentiment
                    assignedAgent
                    createdAt
                    updatedAt
                    person {
                      id
                      name { firstName lastName }
                      avatarUrl
                      jobTitle
                      instagram { primaryLinkUrl }
                      facebook { primaryLinkUrl }
                      emails { primaryEmail }
                      phones { primaryPhoneNumber primaryPhoneCallingCode }
                      company {
                        id
                        name
                        businessEmail { primaryEmail }
                        businessPhone { primaryPhoneNumber primaryPhoneCallingCode }
                        companySize
                        industry
                        whatsappNumber { primaryPhoneNumber primaryPhoneCallingCode }
                        facebook { primaryLinkUrl }
                        instagram { primaryLinkUrl }
                        leads {
                          edges {
                            node {
                              id
                              name
                              status
                            }
                          }
                        }
                      }
                    }
                    companyRecord {
                      id
                      name
                      businessEmail { primaryEmail }
                      businessPhone { primaryPhoneNumber primaryPhoneCallingCode }
                      companySize
                      industry
                      whatsappNumber { primaryPhoneNumber primaryPhoneCallingCode }
                      facebook { primaryLinkUrl }
                      instagram { primaryLinkUrl }
                      leads {
                        edges {
                          node {
                            id
                            name
                            status
                          }
                        }
                      }
                    }
                  }
                }
                pageInfo {
                  hasNextPage
                  endCursor
                }
              }
            }
          `);

          const edges = convRes?.hotsbotConversations?.edges || [];
          convEdges.push(...edges);
          hasMoreConvs = Boolean(convRes?.hotsbotConversations?.pageInfo?.hasNextPage);
          convAfter = convRes?.hotsbotConversations?.pageInfo?.endCursor;
          if (!hasMoreConvs || edges.length === 0) break;
        }
      } catch (convErr) {
        console.warn('[Hotsbot CRM] Primary conversation query failed, falling back to REST:', convErr);
        try {
          const restConvs = await this.fetchApi('/rest/hotsbotConversations?depth=1&limit=500');
          const raw = restConvs?.data?.hotsbotConversations || restConvs?.data || [];
          convEdges = (Array.isArray(raw) ? raw : []).map((c: any) => ({ node: c }));
        } catch {}
      }

      // 2. Fetch all messages with pagination loop so 100% of messages are retrieved
      try {
        let msgAfter: string | undefined = undefined;
        let hasMoreMsgs = true;
        let msgPages = 0;

        while (hasMoreMsgs && msgPages < 20) {
          msgPages++;
          const afterArg = msgAfter ? `, after: "${msgAfter}"` : '';
          const msgRes = await this.rawGraphqlQuery(`
            query GetAllHotsbotMessagesPaginated {
              hotsbotMessages(first: 200${afterArg}) {
                edges {
                  node {
                    id
                    name
                    messageId
                    conversationId
                    content
                    direction
                    senderType
                    sender
                    channel
                    messageType
                    sentAt
                    deliveryStatus
                    externalMessageId
                    attachmentUrl
                    errorDetails
                    text
                    senderName
                    aiModel
                    aiConfidence
                    isInternalNote
                    isUnread
                    createdAt
                    createdBy {
                      workspaceMemberId
                      name
                    }
                    person {
                      id
                      name { firstName lastName }
                      avatarUrl
                    }
                  }
                }
                pageInfo {
                  hasNextPage
                  endCursor
                }
              }
            }
          `);

          const edges = msgRes?.hotsbotMessages?.edges || [];
          msgEdges.push(...edges);
          hasMoreMsgs = Boolean(msgRes?.hotsbotMessages?.pageInfo?.hasNextPage);
          msgAfter = msgRes?.hotsbotMessages?.pageInfo?.endCursor;
          if (!hasMoreMsgs || edges.length === 0) break;
        }
      } catch (msgErr) {
        console.warn('[Hotsbot CRM] Primary message query failed, falling back to REST:', msgErr);
        try {
          const restMsgs = await this.fetchApi('/rest/hotsbotMessages?depth=1&limit=2000');
          const raw = restMsgs?.data?.hotsbotMessages || restMsgs?.data || [];
          msgEdges = (Array.isArray(raw) ? raw : []).map((m: any) => ({ node: m }));
        } catch {}
      }

      // Group messages by all matching conversation identifiers
      const messagesByConvId = new Map<string, Message[]>();

      for (const edge of msgEdges) {
        const m = edge.node;
        if (!m) continue;
        const rawConvId = m.conversationId ? String(m.conversationId).trim() : '';
        let extractedConvId = rawConvId;
        if (!extractedConvId && m.messageId && typeof m.messageId === 'string' && m.messageId.includes('-')) {
          extractedConvId = m.messageId.split('-')[0].trim();
        }
        if (!extractedConvId && !rawConvId) continue;

        const textContent = m.content || m.text || '';
        const timeStr = formatTo24HourTime(m.sentAt, m.createdAt) || '12:00';

        let senderDisplayName = m.sender || m.senderName || 'User';
        if (m.person?.name) {
          const personFullName = `${m.person.name.firstName || ''} ${m.person.name.lastName || ''}`.trim();
          if (personFullName) senderDisplayName = personFullName;
        }

        const msgObj: Message = {
          id: m.id || m.messageId,
          messageId: m.messageId || undefined,
          conversationId: extractedConvId || rawConvId,
          senderType: mapSenderTypeFromCrm(m.senderType),
          senderName: senderDisplayName,
          text: textContent,
          timestamp: timeStr,
          createdAt: m.createdAt,
          channel: mapChannelFromCrm(m.channel),
          isUnread: Boolean((m as any).isUnread),
          isInternalNote: Boolean((m as any).isInternalNote),
          attachmentUrl: m.attachmentUrl || undefined,
          createdById: m.createdBy?.workspaceMemberId || undefined,
          createdByName: m.createdBy?.name || undefined,
          aiMetadata:
            m.senderType === 'BOT'
              ? {
                  model: m.aiModel || 'Hotsbot GPT-4o',
                  confidence: m.aiConfidence ? m.aiConfidence / 100 : 0.95,
                }
              : undefined,
        };

        const targetKeys = new Set<string>();
        if (extractedConvId) targetKeys.add(extractedConvId);
        if (rawConvId) targetKeys.add(rawConvId);

        for (const k of targetKeys) {
          const list = messagesByConvId.get(k) ?? [];
          list.push(msgObj);
          messagesByConvId.set(k, list);
        }
      }

      // Chronological flow: Top to bottom (oldest messages at top -> newest at bottom)
      for (const list of messagesByConvId.values()) {
        list.sort((a, b) => {
          const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          if (timeA && timeB && timeA !== timeB) return timeA - timeB;
          return (a.id || '').localeCompare(b.id || '');
        });
      }

      const result: Conversation[] = [];
      for (const edge of convEdges) {
        const c = edge.node;
        if (!c) continue;

        const businessConvId = c.conversationId ? String(c.conversationId).trim() : (c.customerIdentifier ? String(c.customerIdentifier).trim() : c.id);

        const keysToCheck = [
          c.conversationId ? String(c.conversationId).trim() : '',
          c.customerIdentifier ? String(c.customerIdentifier).trim() : '',
          c.id ? String(c.id).trim() : '',
        ].filter(Boolean);

        const combinedMessageMap = new Map<string, Message>();
        for (const k of keysToCheck) {
          const msgs = messagesByConvId.get(k) || [];
          for (const m of msgs) {
            combinedMessageMap.set(m.id || m.messageId || Math.random().toString(), m);
          }
        }
        const convMessages = Array.from(combinedMessageMap.values());
        convMessages.sort((a, b) => {
          const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          if (timeA && timeB && timeA !== timeB) return timeA - timeB;
          return (a.id || '').localeCompare(b.id || '');
        });

        const latestMsg = convMessages.length > 0 ? convMessages[convMessages.length - 1] : null;
        const lastText = latestMsg ? latestMsg.text : 'No messages yet';
        const lastTime = formatTo24HourTime(latestMsg?.timestamp || latestMsg?.createdAt, c.updatedAt) || 'Now';
        const lastMessageDate = latestMsg?.createdAt || (latestMsg?.timestamp && !isNaN(new Date(latestMsg.timestamp).getTime()) ? latestMsg.timestamp : undefined) || c.updatedAt || c.createdAt || new Date().toISOString();
        const unreadCount = convMessages.filter((m) => m.isUnread === true).length;

        // Resolve person details if connected
        let customerName = c.contact || c.name || 'Customer';
        if (c.person?.name) {
          const fn = `${c.person.name.firstName || ''} ${c.person.name.lastName || ''}`.trim();
          if (fn) customerName = fn;
        }

        const personAvatar = c.person?.avatarUrl || undefined;
        const personJobTitle = c.person?.jobTitle || undefined;
        const personInstagram = parseLink(c.person?.instagram) || undefined;
        const personFacebook = parseLink(c.person?.facebook) || undefined;
        const personEmail = parseEmail(c.person?.emails) || c.person?.emails?.primaryEmail || undefined;
        const personPhone = parsePhone(c.person?.phones) || (c.person?.phones?.primaryPhoneNumber
          ? `${c.person.phones.primaryPhoneCallingCode || ''} ${c.person.phones.primaryPhoneNumber}`.trim()
          : c.customerIdentifier || c.handleOrPhone || '');

        // Resolve company details
        const companyRecord = c.companyRecord || c.person?.company;
        const companyName = companyRecord?.name || c.company || undefined;
        const companyDetails: CompanyDetails | undefined = companyRecord
          ? {
              id: companyRecord.id,
              name: companyRecord.name,
              businessEmail: parseEmail(companyRecord.businessEmail) || undefined,
              businessPhone: parsePhone(companyRecord.businessPhone) || undefined,
              companySize: formatCompanySize(companyRecord.companySize) || undefined,
              industry: companyRecord.industry || undefined,
              whatsappNumber: parsePhone(companyRecord.whatsappNumber) || undefined,
              facebook: parseLink(companyRecord.facebook) || undefined,
              instagram: parseLink(companyRecord.instagram) || undefined,
              leads: parseLeads(companyRecord.leads) || undefined,
              raw: typeof companyRecord.raw === 'object' ? JSON.stringify(companyRecord.raw) : (companyRecord.raw || undefined),
            }
          : undefined;

        const internalNotes = convMessages
          .filter((m) => m.isInternalNote && m.text?.trim())
          .map((m) => m.text.trim());

        const rawSentiment = String(c.sentiment || '').toLowerCase();
        const mappedSentiment: CustomerProfile['sentiment'] =
          rawSentiment === 'urgent' || c.priority === 'URGENT'
            ? 'urgent'
            : rawSentiment === 'negative'
            ? 'negative'
            : rawSentiment === 'neutral'
            ? 'neutral'
            : 'positive';

        const customer: CustomerProfile = {
          id: c.conversationId || c.id,
          name: customerName,
          handleOrPhone: personPhone || c.customerIdentifier || c.handleOrPhone || '',
          email: personEmail,
          company: companyName,
          location: 'Baku, Azerbaijan',
          sentiment: mappedSentiment,
          priority: c.priority || 'NORMAL',
          aiSummary: c.aiSummary || 'Hotsbot Bot Status: ' + (c.botStatus || 'ACTIVE'),
          detectedIntent: c.intent || c.detectedIntent || 'general',
          language: c.language || 'AZ',
          tags: [c.channel || 'WHATSAPP', c.status || 'OPEN'].filter(Boolean),
          assignedAgent: c.assignedTo || c.assignedAgent || 'Unassigned',
          notes: internalNotes,

          // Connected Twenty CRM Person & Company fields
          personId: c.person?.id || undefined,
          avatarUrl: personAvatar,
          jobTitle: personJobTitle,
          instagram: personInstagram,
          facebook: personFacebook,
          primaryEmail: personEmail,
          primaryPhone: personPhone,
          companyId: companyRecord?.id || undefined,
          companyDetails,
        };

        const isAiPaused = String(c.botStatus || '').toUpperCase() === 'PAUSED' || Boolean(c.isAiPaused);
        let mappedStatus = mapStatusFromCrm(c.status);
        if (isAiPaused && mappedStatus === 'ai_active') {
          mappedStatus = 'assigned';
        }

        result.push({
          id: c.id,
          conversationId: businessConvId,
          customer,
          channel: mapChannelFromCrm(c.channel),
          status: mappedStatus,
          unreadCount,
          lastMessageTime: lastTime,
          lastMessageDate,
          lastMessageText: lastText,
          isAiPaused,
          messages: convMessages,
          updatedAt: c.updatedAt,
          createdAt: c.createdAt,
        });
      }

      return result;
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to fetch conversations:', err);
      return [];
    }
  }

  async fetchMessagesForConversation(convId: string, businessConvId?: string): Promise<Message[]> {
    try {
      const idsToQuery = Array.from(new Set([convId, businessConvId].filter(Boolean) as string[]));
      const messageMap = new Map<string, Message>();

      for (const targetId of idsToQuery) {
        let after: string | undefined = undefined;
        let hasMore = true;
        let pages = 0;

        while (hasMore && pages < 10) {
          pages++;
          const afterArg: string = after ? `, after: "${after}"` : '';
          const res: any = await this.rawGraphqlQuery(`
            query GetSpecificConversationMessages($cid: String!) {
              hotsbotMessages(
                filter: { conversationId: { eq: $cid } }
                first: 200${afterArg}
              ) {
                edges {
                  node {
                    id
                    name
                    messageId
                    conversationId
                    content
                    direction
                    senderType
                    sender
                    channel
                    messageType
                    sentAt
                    deliveryStatus
                    externalMessageId
                    attachmentUrl
                    errorDetails
                    text
                    senderName
                    aiModel
                    aiConfidence
                    isInternalNote
                    isUnread
                    createdAt
                    createdBy {
                      workspaceMemberId
                      name
                    }
                    person {
                      id
                      name { firstName lastName }
                      avatarUrl
                    }
                  }
                }
                pageInfo {
                  hasNextPage
                  endCursor
                }
              }
            }
          `, { cid: targetId }).catch(() => null);

          const edges = res?.hotsbotMessages?.edges || [];
          for (const edge of edges) {
            const m = edge.node;
            if (!m) continue;
            const textContent = m.content || m.text || '';
            const timeStr = formatTo24HourTime(m.sentAt, m.createdAt) || '12:00';
            let senderDisplayName = m.sender || m.senderName || 'User';
            if (m.person?.name) {
              const personFullName = `${m.person.name.firstName || ''} ${m.person.name.lastName || ''}`.trim();
              if (personFullName) senderDisplayName = personFullName;
            }

            const msgObj: Message = {
              id: m.id || m.messageId,
              messageId: m.messageId || undefined,
              conversationId: m.conversationId || undefined,
              senderType: mapSenderTypeFromCrm(m.senderType),
              senderName: senderDisplayName,
              text: textContent,
              timestamp: timeStr,
              createdAt: m.createdAt,
              channel: mapChannelFromCrm(m.channel),
              isUnread: Boolean((m as any).isUnread),
              isInternalNote: Boolean((m as any).isInternalNote),
              attachmentUrl: m.attachmentUrl || undefined,
              createdById: m.createdBy?.workspaceMemberId || undefined,
              createdByName: m.createdBy?.name || undefined,
              aiMetadata:
                m.senderType === 'BOT'
                  ? {
                      model: m.aiModel || 'Hotsbot GPT-4o',
                      confidence: m.aiConfidence ? m.aiConfidence / 100 : 0.95,
                    }
                  : undefined,
            };
            messageMap.set(msgObj.id, msgObj);
          }

          hasMore = Boolean(res?.hotsbotMessages?.pageInfo?.hasNextPage);
          after = res?.hotsbotMessages?.pageInfo?.endCursor;
          if (!hasMore || edges.length === 0) break;
        }
      }

      const list = Array.from(messageMap.values());
      list.sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (timeA && timeB && timeA !== timeB) return timeA - timeB;
        return (a.id || '').localeCompare(b.id || '');
      });
      return list;
    } catch (err) {
      console.warn('[HotsbotCrmService] Failed to fetch specific messages for conversation:', err);
      return [];
    }
  }

  async ensurePersonAndCompanyForContact(params: {
    name: string;
    phone?: string;
    email?: string;
    jobTitle?: string;
    avatarUrl?: string;
    instagram?: string;
    facebook?: string;
    companyName?: string;
    industry?: string;
    conversationId?: string;
  }): Promise<{ personId: string; companyId?: string }> {
    try {
      // 1. Check or create Company
      let companyId: string | undefined;
      if (params.companyName) {
        const compSearch = await this.fetchApi(
          `/rest/companies?filter[name][eq]=${encodeURIComponent(params.companyName)}`
        ).catch(() => null);

        if (compSearch?.data?.companies?.[0]) {
          companyId = compSearch.data.companies[0].id;
        } else {
          const compCreated = await this.fetchApi('/rest/companies', {
            method: 'POST',
            body: JSON.stringify({
              name: params.companyName,
              industry: params.industry || 'General Business',
            }),
          }).catch(() => null);
          if (compCreated?.data?.createCompany?.id) {
            companyId = compCreated.data.createCompany.id;
          }
        }
      }

      // 2. Check or create Person
      const nameParts = params.name.trim().split(' ');
      const firstName = nameParts[0] || 'Customer';
      const lastName = nameParts.slice(1).join(' ') || '';

      const personPayload: Record<string, any> = {
        name: { firstName, lastName },
        jobTitle: params.jobTitle || 'Customer',
        avatarUrl: params.avatarUrl || '',
        instagram: params.instagram || '',
        facebook: params.facebook || '',
      };

      if (params.email) {
        personPayload.emails = { primaryEmail: params.email };
      }
      if (params.phone) {
        personPayload.phones = {
          primaryPhoneNumber: params.phone.replace(/[^0-9]/g, ''),
          primaryPhoneCallingCode: params.phone.startsWith('+994') ? '+994' : '',
        };
      }
      if (companyId) {
        personPayload.companyId = companyId;
      }

      const createdPerson = await this.fetchApi('/rest/people', {
        method: 'POST',
        body: JSON.stringify(personPayload),
      });

      const personId = createdPerson?.data?.createPerson?.id;

      // 3. Link to Conversation if provided
      if (params.conversationId && personId) {
        const client = this.getClient();
        await client.mutation({
          updateHotsbotConversation: {
            __args: {
              id: params.conversationId,
              data: {
                personId,
                companyRecordId: companyId || undefined,
              },
            },
            id: true,
          },
        }).catch(() => null);
      }

      return { personId, companyId };
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to ensure person/company:', err);
      return { personId: '' };
    }
  }

  async updatePersonProfile(
    personId: string,
    updates: {
      firstName?: string;
      lastName?: string;
      jobTitle?: string;
      instagram?: string;
      facebook?: string;
      primaryEmail?: string;
      primaryPhone?: string;
      avatarUrl?: string;
    }
  ): Promise<boolean> {
    try {
      const payload: Record<string, any> = {};
      if (updates.firstName !== undefined || updates.lastName !== undefined) {
        payload.name = {
          firstName: updates.firstName || '',
          lastName: updates.lastName || '',
        };
      }
      if (updates.jobTitle !== undefined) payload.jobTitle = updates.jobTitle;
      if (updates.instagram !== undefined) payload.instagram = updates.instagram;
      if (updates.facebook !== undefined) payload.facebook = updates.facebook;
      if (updates.instagram !== undefined) {
        payload.instagram = updates.instagram ? { primaryLinkUrl: updates.instagram, primaryLinkLabel: '' } : null;
      }
      if (updates.facebook !== undefined) {
        payload.facebook = updates.facebook ? { primaryLinkUrl: updates.facebook, primaryLinkLabel: '' } : null;
      }
      if (updates.avatarUrl !== undefined) payload.avatarUrl = updates.avatarUrl;
      if (updates.primaryEmail !== undefined) {
        payload.emails = { primaryEmail: updates.primaryEmail };
      }
      if (updates.primaryPhone !== undefined) {
        payload.phones = {
          primaryPhoneNumber: updates.primaryPhone.replace(/[^0-9]/g, ''),
        };
      }

      await this.fetchApi(`/rest/people/${personId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      return true;
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to update person profile:', err);
      return false;
    }
  }

  async updateCompanyProfile(
    companyId: string,
    updates: {
      name?: string;
      domainName?: string;
      businessEmail?: string;
      businessPhone?: string;
      companySize?: string;
      industry?: string;
      whatsappNumber?: string;
      facebook?: string;
      instagram?: string;
      leads?: string;
      raw?: string;
    }
  ): Promise<boolean> {
    try {
      const payload: Record<string, any> = {};
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.domainName !== undefined) {
        payload.domainName = updates.domainName ? { primaryLinkUrl: updates.domainName, primaryLinkLabel: '' } : null;
      }
      if (updates.businessEmail !== undefined) {
        payload.businessEmail = updates.businessEmail ? { primaryEmail: updates.businessEmail } : null;
      }
      if (updates.businessPhone !== undefined) {
        payload.businessPhone = updates.businessPhone ? { primaryPhoneNumber: updates.businessPhone, primaryPhoneCallingCode: '' } : null;
      }
      if (updates.whatsappNumber !== undefined) {
        payload.whatsappNumber = updates.whatsappNumber ? { primaryPhoneNumber: updates.whatsappNumber, primaryPhoneCallingCode: '' } : null;
      }
      if (updates.companySize !== undefined) {
        payload.companySize = updates.companySize ? toCompanySizeCrm(updates.companySize) : null;
      }
      if (updates.industry !== undefined) {
        payload.industry = updates.industry || null;
      }
      if (updates.facebook !== undefined) {
        payload.facebook = updates.facebook ? { primaryLinkUrl: updates.facebook, primaryLinkLabel: '' } : null;
      }
      if (updates.instagram !== undefined) {
        payload.instagram = updates.instagram ? { primaryLinkUrl: updates.instagram, primaryLinkLabel: '' } : null;
      }
      if (updates.raw !== undefined) {
        if (!updates.raw) {
          payload.raw = null;
        } else {
          try {
            payload.raw = typeof updates.raw === 'string' ? JSON.parse(updates.raw) : updates.raw;
          } catch {
            payload.raw = { notes: updates.raw };
          }
        }
      }

      await this.fetchApi(`/rest/companies/${companyId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      return true;
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to update company profile:', err);
      return false;
    }
  }

  private cachedCurrentAgent: CurrentAgentProfile | null = null;

  async getCurrentWorkspaceMember(): Promise<CurrentAgentProfile | null> {
    if (this.cachedCurrentAgent) {
      return this.cachedCurrentAgent;
    }

    try {
      const baseUrl = this.getApiBaseUrl();
      const token = await this.ensureAuthToken();

      // Step 1: Attempt to extract userId from JWT token if available
      let tokenUserId: string | null = null;
      if (token && token.includes('.')) {
        try {
          const parts = token.split('.');
          if (parts[1]) {
            const decodedStr = typeof atob === 'function'
              ? atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
              : Buffer.from(parts[1], 'base64').toString('utf8');
            const payload = JSON.parse(decodedStr);
            if (payload?.userId) {
              tokenUserId = payload.userId;
            }
          }
        } catch {}
      }

      // Step 2: Query /metadata to get currentUser
      let currentUserId = tokenUserId;
      let currentUserEmail: string | undefined;
      let metaFirstName: string | undefined;
      let metaLastName: string | undefined;

      try {
        const metaRes = await fetch(`${baseUrl}/metadata`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            query: '{ currentUser { id email firstName lastName } }',
          }),
        });
        if (metaRes.ok) {
          const metaJson = await metaRes.json();
          const cu = metaJson?.data?.currentUser;
          if (cu) {
            if (cu.id) currentUserId = cu.id;
            if (cu.email) currentUserEmail = cu.email;
            if (cu.firstName) metaFirstName = cu.firstName.trim();
            if (cu.lastName) metaLastName = cu.lastName.trim();
          }
        }
      } catch (metaErr) {
        console.warn('[HotsbotCrmService] Could not fetch currentUser from /metadata:', metaErr);
      }

      // Step 3: Fetch workspaceMembers from /rest/workspaceMembers
      try {
        const wmRes = await this.fetchApi('/rest/workspaceMembers');
        const members: any[] = wmRes?.data?.workspaceMembers || [];

        let matchedMember: any = null;
        if (currentUserId) {
          matchedMember = members.find((m: any) => m.userId === currentUserId || m.id === currentUserId);
        }
        if (!matchedMember && currentUserEmail) {
          matchedMember = members.find(
            (m: any) => m.userEmail && m.userEmail.toLowerCase() === currentUserEmail!.toLowerCase()
          );
        }
        if (!matchedMember && members.length > 0) {
          // If only 1 member or fallback, use first
          matchedMember = members[0];
        }

        if (matchedMember) {
          const fn = (matchedMember.name?.firstName || metaFirstName || '').trim();
          const ln = (matchedMember.name?.lastName || metaLastName || '').trim();
          const full = `${fn} ${ln}`.trim() || matchedMember.userEmail || 'Agent';

          const profile: CurrentAgentProfile = {
            id: matchedMember.id,
            userId: matchedMember.userId,
            firstName: fn,
            lastName: ln,
            fullName: full,
            email: matchedMember.userEmail || currentUserEmail,
            avatarUrl: matchedMember.avatarUrl || undefined,
          };
          this.cachedCurrentAgent = profile;
          return profile;
        }
      } catch (wmErr) {
        console.warn('[HotsbotCrmService] Could not fetch workspaceMembers:', wmErr);
      }

      // Fallback if metadata had first/last name
      if (metaFirstName || metaLastName || currentUserEmail) {
        const full = `${metaFirstName || ''} ${metaLastName || ''}`.trim() || currentUserEmail || 'Agent';
        const profile: CurrentAgentProfile = {
          id: currentUserId || 'agent',
          userId: currentUserId || undefined,
          firstName: metaFirstName || '',
          lastName: metaLastName || '',
          fullName: full,
          email: currentUserEmail,
        };
        this.cachedCurrentAgent = profile;
        return profile;
      }
    } catch (err) {
      console.warn('[HotsbotCrmService] Failed to resolve current workspace member:', err);
    }

    return null;
  }

  async sendMessage(params: {
    conversationId: string;
    messageId?: string;
    text: string;
    senderName: string;
    channel?: Channel;
    personId?: string;
    attachmentUrl?: string;
    senderType?: MessageSenderType;
    isInternalNote?: boolean;
  }): Promise<Message | null> {
    try {
      const cleanText = sanitizeText(params.text, 4000);
      const cleanAttachmentUrl = params.attachmentUrl?.trim() || undefined;
      if (!cleanText && !cleanAttachmentUrl) return null;
      const crmChannel = mapChannelToCrm(params.channel || 'whatsapp');
      const nowStr = formatTo24HourTime(new Date());

      // Generate 8-digit message id suffix for agent messages: format {conversationId}-{8digits}
      // e.g. 1113142259-84729104 (never overlaps with API message IDs like 1113142259-93)
      const random8Digits = Math.floor(10000000 + Math.random() * 90000000).toString();
      const messageId = params.messageId || `${params.conversationId}-${random8Digits}`;

      let crmSenderType = 'AGENT';
      if (params.senderType === 'system') {
        crmSenderType = 'SYSTEM';
      } else if (params.senderType === 'customer') {
        crmSenderType = 'CUSTOMER';
      } else if (params.senderType === 'ai') {
        crmSenderType = 'BOT';
      }

      const isNote = Boolean(params.isInternalNote);

      const messageData: Record<string, any> = {
        name: isNote ? 'Daxili Qeyd - ' + params.senderName : (params.senderType === 'system' ? 'Sistem Bildirişi' : 'Message from ' + params.senderName),
        messageId: messageId,
        conversationId: params.conversationId,
        content: cleanText || cleanAttachmentUrl || '',
        text: cleanText || cleanAttachmentUrl || '',
        direction: 'OUTBOUND',
        senderType: crmSenderType,
        sender: params.senderName,
        senderName: params.senderName,
        channel: crmChannel,
        messageType: cleanAttachmentUrl ? 'ATTACHMENT' : 'TEXT',
        sentAt: nowStr,
        deliveryStatus: 'DELIVERED',
        isInternalNote: isNote,
        isUnread: false,
      };

      if (cleanAttachmentUrl) {
        messageData.attachmentUrl = cleanAttachmentUrl;
      }

      if (params.personId) {
        messageData.personId = params.personId;
      }

      let createdId: string | null = null;
      let createdTime: string = new Date().toISOString();

      try {
        const client = this.getClient();
        const res = await client.mutation({
          createHotsbotMessage: {
            __args: {
              data: messageData,
            },
            id: true,
            createdAt: true,
          },
        });
        createdId = res.createHotsbotMessage?.id || null;
        createdTime = res.createHotsbotMessage?.createdAt || createdTime;
      } catch (mutErr) {
        console.warn('[Hotsbot CRM] Genql mutation failed, falling back to raw GraphQL mutation:', mutErr);
        try {
          const rawRes = await this.rawGraphqlQuery(
            `mutation CreateAgentMsg($data: HotsbotMessageCreateInput!) {
              createHotsbotMessage(data: $data) {
                id
                createdAt
              }
            }`,
            { data: messageData }
          );
          createdId = rawRes?.createHotsbotMessage?.id || null;
          createdTime = rawRes?.createHotsbotMessage?.createdAt || createdTime;
        } catch (rawErr) {
          console.warn('[Hotsbot CRM] Raw GraphQL mutation failed, falling back to REST POST:', rawErr);
          const restRes = await this.fetchApi('/rest/hotsbotMessages', {
            method: 'POST',
            body: JSON.stringify(messageData),
          });
          createdId = restRes?.data?.hotsbotMessage?.id || restRes?.data?.id || null;
        }
      }

      return {
        id: createdId || messageId,
        messageId: messageId,
        conversationId: params.conversationId,
        senderType: params.senderType || 'human',
        senderName: params.senderName,
        text: cleanText || cleanAttachmentUrl || '',
        timestamp: nowStr,
        createdAt: createdTime,
        channel: params.channel || 'whatsapp',
        isUnread: false,
        isInternalNote: isNote,
        attachmentUrl: cleanAttachmentUrl || undefined,
      };
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to send message:', err);
      return null;
    }
  }

  async deleteMessage(messageId: string): Promise<boolean> {
    try {
      if (!messageId) return false;
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (uuidRegex.test(messageId)) {
        await this.fetchApi(`/rest/hotsbotMessages/${messageId}`, {
          method: 'DELETE',
        });
        return true;
      }

      // If non-UUID or custom format, search by messageId field
      const searchRes = await this.fetchApi(`/rest/hotsbotMessages?filter[messageId][eq]=${encodeURIComponent(messageId)}`);
      const matched = searchRes?.data?.hotsbotMessages?.[0];
      if (matched?.id) {
        await this.fetchApi(`/rest/hotsbotMessages/${matched.id}`, {
          method: 'DELETE',
        });
        return true;
      }
      return false;
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to delete message:', err);
      return false;
    }
  }

  async markConversationAsRead(conversationId: string, messageIds: string[]): Promise<boolean> {
    try {
      const idsToPatch = new Set<string>();
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      if (messageIds && messageIds.length > 0) {
        for (const mid of messageIds) {
          if (mid && uuidRegex.test(mid)) {
            idsToPatch.add(mid);
          }
        }
      }

      if (conversationId) {
        try {
          const res = await this.fetchApi(
            `/rest/hotsbotMessages?filter[conversationId][eq]=${encodeURIComponent(conversationId)}&filter[isUnread][eq]=true&limit=50`
          ).catch(() => null);
          const unreadMsgs = res?.data?.hotsbotMessages || [];
          unreadMsgs.forEach((msg: any) => {
            if (msg?.id) idsToPatch.add(msg.id);
          });
        } catch {}
      }

      if (idsToPatch.size === 0) return true;

      // Patch in small batches of at most 5 concurrently to avoid flooding
      const patchList = Array.from(idsToPatch).slice(0, 30);
      for (let i = 0; i < patchList.length; i += 5) {
        const chunk = patchList.slice(i, i + 5);
        await Promise.all(
          chunk.map((msgId) =>
            this.fetchApi(`/rest/hotsbotMessages/${msgId}`, {
              method: 'PATCH',
              body: JSON.stringify({ isUnread: false }),
            }).catch(() => {})
          )
        );
      }
      return true;
    } catch {
      return false;
    }
  }

  async setAiPaused(conversationId: string, isAiPaused: boolean): Promise<boolean> {
    const botStatus = isAiPaused ? 'PAUSED' : 'ACTIVE';
    try {
      const client = this.getClient();
      await client.mutation({
        updateHotsbotConversation: {
          __args: {
            id: conversationId,
            data: {
              isAiPaused: isAiPaused,
              botStatus,
            },
          },
          id: true,
        },
      });
      return true;
    } catch (err) {
      console.warn('[HotsbotCrmService] GraphQL setAiPaused failed, trying REST PATCH fallback:', err);
      try {
        await this.fetchApi(`/rest/hotsbotConversations/${conversationId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            isAiPaused,
            botStatus,
          }),
        });
        return true;
      } catch (restErr) {
        console.error('[HotsbotCrmService] Failed to toggle AI paused:', restErr);
        return false;
      }
    }
  }

  async setConversationStatus(conversationId: string, status: ConversationStatus): Promise<boolean> {
    try {
      const client = this.getClient();
      const nowStr = new Date().toISOString();
      await client.mutation({
        updateHotsbotConversation: {
          __args: {
            id: conversationId,
            data: {
              status: mapStatusToCrm(status),
              resolvedAt: status === 'resolved' ? nowStr : '',
            },
          },
          id: true,
        },
      });
      return true;
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to set status:', err);
      return false;
    }
  }

  async fetchFullPerson(personId: string): Promise<PersonFullRecord | null> {
    try {
      const data = await this.fetchApi(`/rest/people/${personId}`);
      const p = data?.data?.person;
      if (!p) return null;

      const fn = p.name?.firstName || '';
      const ln = p.name?.lastName || '';
      const fullName = `${fn} ${ln}`.trim() || 'Customer';

      let companyDetails: CompanyDetails | undefined = undefined;
      let companyName: string | undefined = undefined;
      if (p.companyId) {
        try {
          const compData = await this.fetchApi(`/rest/companies/${p.companyId}`);
          const c = compData?.data?.company;
          if (c) {
            companyName = c.name;
            companyDetails = {
              id: c.id,
              name: c.name,
              domainName: parseLink(c.domainName) || c.domainName || '',
              industry: c.industry || '',
              companySize: formatCompanySize(c.companySize) || '',
              businessEmail: parseEmail(c.businessEmail) || '',
              businessPhone: parsePhone(c.businessPhone) || '',
              whatsappNumber: parsePhone(c.whatsappNumber) || '',
              instagram: parseLink(c.instagram) || '',
              facebook: parseLink(c.facebook) || '',
              leads: parseLeads(c.leads) || '',
              raw: typeof c.raw === 'object' ? JSON.stringify(c.raw, null, 2) : (c.raw || ''),
              address: c.address?.addressCity || '',
            };
          }
        } catch {
          // ignore company error
        }
      }

      // Fetch linked conversations
      const allConvs = await this.fetchConversations().catch(() => []);
      const linkedConvs = allConvs.filter(
        (c) => c.customer.personId === personId || c.customer.name.toLowerCase() === fullName.toLowerCase()
      );

      const allMessages: Message[] = [];
      linkedConvs.forEach((c) => allMessages.push(...c.messages));
      allMessages.sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeA - timeB;
      });

      const phoneCalling = p.phones?.primaryPhoneCallingCode || '';
      const phoneNum = p.phones?.primaryPhoneNumber || '';
      const fullPhone = parsePhone(p.phones) || (phoneNum ? `${phoneCalling} ${phoneNum}`.trim() : '');

      return {
        id: p.id,
        firstName: fn,
        lastName: ln,
        fullName,
        jobTitle: p.jobTitle || '',
        avatarUrl: p.avatarUrl || '',
        primaryEmail: parseEmail(p.emails) || p.emails?.primaryEmail || '',
        primaryPhone: fullPhone,
        instagram: parseLink(p.instagram) || '',
        facebook: parseLink(p.facebook) || '',
        linkedin: parseLink(p.linkedinLink) || '',
        companyId: p.companyId || undefined,
        companyName,
        companyDetails,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
        deletedAt: p.deletedAt,
        createdBy: p.createdBy?.name || 'System / API',
        updatedBy: p.updatedBy?.name || 'System / User',
        conversations: linkedConvs,
        messages: allMessages,
      };
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to fetch full person:', err);
      return null;
    }
  }

  async fetchFullCompany(companyId: string): Promise<CompanyFullRecord | null> {
    try {
      const data = await this.fetchApi(`/rest/companies/${companyId}`);
      const c = data?.data?.company;
      if (!c) return null;

      // Fetch people for this company
      let team: any[] = [];
      try {
        const teamData = await this.fetchApi(`/rest/people?filter[companyId][eq]=${companyId}&limit=50`);
        const peopleList = teamData?.data?.people || [];
        team = peopleList.map((p: any) => {
          const fn = p.name?.firstName || '';
          const ln = p.name?.lastName || '';
          const pName = `${fn} ${ln}`.trim() || 'Team Member';
          return {
            id: p.id,
            name: pName,
            jobTitle: p.jobTitle || '',
            avatarUrl: p.avatarUrl || '',
            email: parseEmail(p.emails) || p.emails?.primaryEmail || '',
            phone: parsePhone(p.phones) || (p.phones?.primaryPhoneNumber
              ? `${p.phones.primaryPhoneCallingCode || ''} ${p.phones.primaryPhoneNumber}`.trim()
              : ''),
            instagram: parseLink(p.instagram) || '',
            facebook: parseLink(p.facebook) || '',
          };
        });
      } catch {
        // ignore team error
      }

      // Fetch linked conversations
      const allConvs = await this.fetchConversations().catch(() => []);
      const linkedConvs = allConvs.filter(
        (conv) =>
          conv.customer.companyId === companyId ||
          (conv.customer.company && conv.customer.company.toLowerCase() === (c.name || '').toLowerCase())
      );

      return {
        id: c.id,
        name: c.name || 'Company',
        domainName: parseLink(c.domainName) || c.domainName || '',
        industry: c.industry || '',
        companySize: formatCompanySize(c.companySize) || '',
        address: c.address?.addressStreet1 || c.address?.addressCity || '',
        annualRevenue: c.annualRevenue?.amountMicros
          ? `$${(c.annualRevenue.amountMicros / 1000000).toLocaleString()}`
          : '',
        businessEmail: parseEmail(c.businessEmail) || '',
        businessPhone: parsePhone(c.businessPhone) || '',
        whatsappNumber: parsePhone(c.whatsappNumber) || '',
        facebook: parseLink(c.facebook) || '',
        instagram: parseLink(c.instagram) || '',
        linkedin: parseLink(c.linkedinLink) || '',
        raw: typeof c.raw === 'object' ? JSON.stringify(c.raw, null, 2) : (c.raw || ''),
        leads: parseLeads(c.leads) || '',
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
        createdBy: c.createdBy?.name || 'System / API',
        updatedBy: c.updatedBy?.name || 'System / User',
        people: team,
        conversations: linkedConvs,
      };
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to fetch full company:', err);
      return null;
    }
  }
}

export const hotsbotCrm = new HotsbotCrmService();
