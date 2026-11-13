import { CoreApiClient } from 'twenty-client-sdk/core';
import { Channel, CompanyDetails, CompanyFullRecord, Conversation, ConversationStatus, CustomerProfile, Message, MessageSenderType, PersonFullRecord } from './types';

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
    case 'WEBSITE':
    case 'WEBSITE_WIDGET':
      return 'web';
    case 'WHATSAPP':
    default:
      return 'whatsapp';
  }
}

function mapChannelToCrm(channel: Channel): 'WHATSAPP' | 'INSTAGRAM' | 'TELEGRAM' | 'WEBSITE' {
  switch (channel) {
    case 'instagram':
      return 'INSTAGRAM';
    case 'telegram':
      return 'TELEGRAM';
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

export class HotsbotCrmService {
  private client: CoreApiClient | null = null;
  private lastToken: string | null = null;
  private lastBaseUrl: string | null = null;

  public getApiBaseUrl(): string {
    // 1. Process environment (injected by Twenty front-component host)
    try {
      const proc = (globalThis as any)?.process;
      const envUrl = proc?.env?.TWENTY_API_URL;
      if (typeof envUrl === 'string' && envUrl.startsWith('http')) {
        return envUrl.replace(/\/+$/, '');
      }
    } catch {}

    // 2. Window location ancestor origins (works inside iframe in Chrome)
    try {
      const ancestors = (window as any)?.location?.ancestorOrigins;
      if (ancestors && ancestors.length > 0 && typeof ancestors[0] === 'string' && ancestors[0].startsWith('http')) {
        return ancestors[0].replace(/\/+$/, '');
      }
    } catch {}

    // 3. Document referrer (works inside iframe)
    try {
      if (typeof document !== 'undefined' && document.referrer) {
        const refOrigin = new URL(document.referrer).origin;
        if (refOrigin && refOrigin.startsWith('http')) {
          return refOrigin.replace(/\/+$/, '');
        }
      }
    } catch {}

    // 4. Window env configuration
    try {
      if (typeof window !== 'undefined') {
        const w = window as any;
        const envUrl = w._env_?.REACT_APP_SERVER_BASE_URL || w.__env__?.REACT_APP_SERVER_BASE_URL;
        if (typeof envUrl === 'string' && envUrl.startsWith('http')) {
          return envUrl.replace(/\/+$/, '');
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

    // 6. Direct window origin if not "null"
    try {
      if (typeof window !== 'undefined' && window.location?.origin) {
        const orig = window.location.origin;
        if (orig !== 'null' && (orig.startsWith('http://') || orig.startsWith('https://'))) {
          return orig.replace(/\/+$/, '');
        }
      }
    } catch {}

    return 'http://localhost:2020';
  }

  public getAuthToken(): string | null {
    // 1. Process environment (injected by Twenty front-component host)
    try {
      const proc = (globalThis as any)?.process;
      if (proc?.env?.TWENTY_APP_ACCESS_TOKEN && typeof proc.env.TWENTY_APP_ACCESS_TOKEN === 'string') {
        return proc.env.TWENTY_APP_ACCESS_TOKEN;
      }
      if (proc?.env?.TWENTY_APP_APPLICATION_ACCESS_TOKEN && typeof proc.env.TWENTY_APP_APPLICATION_ACCESS_TOKEN === 'string') {
        return proc.env.TWENTY_APP_APPLICATION_ACCESS_TOKEN;
      }
      if (proc?.env?.TWENTY_API_KEY && typeof proc.env.TWENTY_API_KEY === 'string') {
        return proc.env.TWENTY_API_KEY;
      }
    } catch {}

    // 2. Global window objects
    try {
      if (typeof window !== 'undefined') {
        const w = window as any;
        if (w.__twentyAppAccessToken && typeof w.__twentyAppAccessToken === 'string') {
          return w.__twentyAppAccessToken;
        }
        if (w.__twentyApiKey && typeof w.__twentyApiKey === 'string') {
          return w.__twentyApiKey;
        }
        const stored = window.localStorage?.getItem('twenty_api_key');
        if (stored) return stored;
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

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      this.client = new CoreApiClient({
        url: `${baseUrl}/graphql`,
        headers,
      });
    }
    return this.client;
  }

  public async rawGraphqlQuery(query: string, variables: Record<string, any> = {}): Promise<any> {
    const origin = this.getApiBaseUrl();
    const token = this.getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${origin}/graphql`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables }),
      credentials: 'include',
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`GraphQL HTTP error ${res.status}: ${text}`);
    }

    const json = await res.json();
    if (json.errors && json.errors.length > 0) {
      throw new Error(`GraphQL error: ${json.errors.map((e: any) => e.message).join(', ')}`);
    }
    return json.data;
  }

  private async fetchApi(path: string, options: RequestInit = {}): Promise<any> {
    const origin = this.getApiBaseUrl();
    const token = this.getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${origin}${path}`, {
      credentials: 'include',
      ...options,
      headers,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`API error ${res.status}: ${text}`);
    }
    return res.json();
  }

  async fetchConversations(): Promise<Conversation[]> {
    try {
      let convEdges: any[] = [];
      let msgEdges: any[] = [];

    // Try Genql client first
    try {
      const client = this.getClient();
      const convResponse = await client.query({
        hotsbotConversations: {
          __args: {
            first: 50,
          },
          edges: {
            node: {
              id: true,
              name: true,
              conversationId: true,
              contact: true,
              company: true,
              channel: true,
              status: true,
              priority: true,
              assignedTo: true,
              customerIdentifier: true,
              botStatus: true,
              intent: true,
              externalThreadId: true,
              resolvedAt: true,
              handleOrPhone: true,
              isAiPaused: true,
              aiSummary: true,
              detectedIntent: true,
              language: true,
              sentiment: true,
              assignedAgent: true,
              createdAt: true,
              updatedAt: true,
              // Solid connection to Person model
              person: {
                id: true,
                name: { firstName: true, lastName: true },
                avatarUrl: true,
                jobTitle: true,
                instagram: true,
                facebook: true,
                emails: { primaryEmail: true },
                phones: { primaryPhoneNumber: true, primaryPhoneCallingCode: true },
                company: {
                  id: true,
                  name: true,
                  businessEmail: true,
                  businessPhone: true,
                  companySize: true,
                  industry: true,
                  whatsappNumber: true,
                  facebook: true,
                  instagram: true,
                  leads: true,
                },
              },
              // Solid connection to Company model
              companyRecord: {
                id: true,
                name: true,
                businessEmail: true,
                businessPhone: true,
                companySize: true,
                industry: true,
                whatsappNumber: true,
                facebook: true,
                instagram: true,
                leads: true,
              },
            },
          },
        },
      });

      convEdges = convResponse.hotsbotConversations?.edges ?? [];

      // Query Messages
      const msgResponse = await client.query({
        hotsbotMessages: {
          __args: {
            first: 200,
          },
          edges: {
            node: {
              id: true,
              name: true,
              messageId: true,
              conversationId: true,
              content: true,
              direction: true,
              senderType: true,
              sender: true,
              channel: true,
              messageType: true,
              sentAt: true,
              deliveryStatus: true,
              externalMessageId: true,
              attachmentUrl: true,
              errorDetails: true,
              text: true,
              senderName: true,
              aiModel: true,
              aiConfidence: true,
              isInternalNote: true,
              ...({ isUnread: true } as any),
              createdAt: true,
              person: {
                id: true,
                name: { firstName: true, lastName: true },
                avatarUrl: true,
              },
            },
          },
        },
      });

      msgEdges = msgResponse.hotsbotMessages?.edges ?? [];
    } catch (clientErr) {
      console.warn('[Hotsbot CRM] Genql client query failed, falling back to raw GraphQL query:', clientErr);
      try {
        const rawData = await this.rawGraphqlQuery(`
          query HotsbotInboxFallbackData {
            hotsbotConversations(first: 50) {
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
                    instagram
                    facebook
                    emails { primaryEmail }
                    phones { primaryPhoneNumber primaryPhoneCallingCode }
                    company {
                      id
                      name
                      businessEmail
                      businessPhone
                      companySize
                      industry
                      whatsappNumber
                      facebook
                      instagram
                      leads
                    }
                  }
                  companyRecord {
                    id
                    name
                    businessEmail
                    businessPhone
                    companySize
                    industry
                    whatsappNumber
                    facebook
                    instagram
                    leads
                  }
                }
              }
            }
            hotsbotMessages(first: 200) {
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
                  person {
                    id
                    name { firstName lastName }
                    avatarUrl
                  }
                }
              }
            }
          }
        `);
        convEdges = rawData?.hotsbotConversations?.edges ?? [];
        msgEdges = rawData?.hotsbotMessages?.edges ?? [];
      } catch (rawErr) {
        console.error('[Hotsbot CRM] Both Genql and raw GraphQL query failed:', rawErr);
        throw rawErr;
      }
    }
      const messagesByConvId = new Map<string, Message[]>();

      for (const edge of msgEdges) {
        const m = edge.node;
        if (!m || !m.conversationId) continue;
        const convId = m.conversationId;
        const list = messagesByConvId.get(convId) ?? [];

        const textContent = m.content || m.text || '';
        const timeStr =
          m.sentAt ||
          (m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '12:00');

        let senderDisplayName = m.sender || m.senderName || 'User';
        if (m.person?.name) {
          const personFullName = `${m.person.name.firstName || ''} ${m.person.name.lastName || ''}`.trim();
          if (personFullName) senderDisplayName = personFullName;
        }

        list.push({
          id: m.id || m.messageId,
          senderType: mapSenderTypeFromCrm(m.senderType),
          senderName: senderDisplayName,
          text: textContent,
          timestamp: timeStr,
          createdAt: m.createdAt,
          channel: mapChannelFromCrm(m.channel),
          isUnread: Boolean((m as any).isUnread),
          aiMetadata:
            m.senderType === 'BOT'
              ? {
                  model: m.aiModel || 'Hotsbot GPT-4o',
                  confidence: m.aiConfidence ? m.aiConfidence / 100 : 0.95,
                }
              : undefined,
        });
        messagesByConvId.set(convId, list);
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

        const convMessages =
          messagesByConvId.get(c.id) ??
          (c.conversationId ? messagesByConvId.get(c.conversationId) : undefined) ??
          [];

        const latestMsg = convMessages.length > 0 ? convMessages[convMessages.length - 1] : null;
        const lastText = latestMsg ? latestMsg.text : 'No messages yet';
        const lastTime = latestMsg
          ? latestMsg.timestamp
          : (c.updatedAt ? new Date(c.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now');
        const unreadCount = convMessages.filter((m) => m.isUnread === true).length;

        // Resolve person details if connected
        let customerName = c.contact || c.name || 'Customer';
        if (c.person?.name) {
          const fn = `${c.person.name.firstName || ''} ${c.person.name.lastName || ''}`.trim();
          if (fn) customerName = fn;
        }

        const personAvatar = c.person?.avatarUrl || undefined;
        const personJobTitle = c.person?.jobTitle || undefined;
        const personInstagram = c.person?.instagram || undefined;
        const personFacebook = c.person?.facebook || undefined;
        const personEmail = c.person?.emails?.primaryEmail || undefined;
        const personPhone = c.person?.phones?.primaryPhoneNumber
          ? `${c.person.phones.primaryPhoneCallingCode || ''} ${c.person.phones.primaryPhoneNumber}`.trim()
          : c.customerIdentifier || c.handleOrPhone || '';

        // Resolve company details
        const companyRecord = c.companyRecord || c.person?.company;
        const companyName = companyRecord?.name || c.company || undefined;
        const companyDetails: CompanyDetails | undefined = companyRecord
          ? {
              id: companyRecord.id,
              name: companyRecord.name,
              businessEmail: companyRecord.businessEmail || undefined,
              businessPhone: companyRecord.businessPhone || undefined,
              companySize: companyRecord.companySize || undefined,
              industry: companyRecord.industry || undefined,
              whatsappNumber: companyRecord.whatsappNumber || undefined,
              facebook: companyRecord.facebook || undefined,
              instagram: companyRecord.instagram || undefined,
              leads: companyRecord.leads || undefined,
            }
          : undefined;

        const customer: CustomerProfile = {
          id: c.conversationId || c.id,
          name: customerName,
          handleOrPhone: personPhone || c.customerIdentifier || c.handleOrPhone || '',
          email: personEmail,
          company: companyName,
          location: 'Baku, Azerbaijan',
          sentiment: c.priority === 'URGENT' ? 'urgent' : 'positive',
          aiSummary: c.aiSummary || 'Hotsbot Bot Status: ' + (c.botStatus || 'ACTIVE'),
          detectedIntent: c.intent || c.detectedIntent || 'general',
          language: c.language || 'AZ',
          tags: [c.channel || 'WHATSAPP', c.status || 'OPEN', c.priority || 'NORMAL'],
          assignedAgent: c.assignedTo || c.assignedAgent || 'Unassigned',
          notes: [],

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

        result.push({
          id: c.id,
          customer,
          channel: mapChannelFromCrm(c.channel),
          status: mapStatusFromCrm(c.status),
          unreadCount,
          lastMessageTime: lastTime,
          lastMessageText: lastText,
          isAiPaused: c.botStatus === 'PAUSED' || Boolean(c.isAiPaused),
          messages: convMessages,
        });
      }

      return result;
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to fetch conversations:', err);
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
      await this.fetchApi(`/rest/companies/${companyId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      return true;
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to update company profile:', err);
      return false;
    }
  }

  async sendMessage(params: {
    conversationId: string;
    text: string;
    senderName: string;
    channel: Channel;
    personId?: string;
  }): Promise<Message | null> {
    try {
      const client = this.getClient();
      const cleanText = sanitizeText(params.text, 4000);
      if (!cleanText) return null;
      const crmChannel = mapChannelToCrm(params.channel);
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const messageId = 'msg_' + Date.now();

      const messageData: Record<string, any> = {
        name: 'Message from ' + params.senderName,
        messageId: messageId,
        conversationId: params.conversationId,
        content: cleanText,
        text: cleanText,
        direction: 'OUTBOUND',
        senderType: 'AGENT',
        sender: params.senderName,
        senderName: params.senderName,
        channel: crmChannel,
        messageType: 'TEXT',
        sentAt: nowStr,
        deliveryStatus: 'DELIVERED',
        isInternalNote: false,
        isUnread: false,
      };

      if (params.personId) {
        messageData.personId = params.personId;
      }

      const res = await client.mutation({
        createHotsbotMessage: {
          __args: {
            data: messageData,
          },
          id: true,
          createdAt: true,
        },
      });

      const created = res.createHotsbotMessage;

      return {
        id: created?.id || messageId,
        senderType: 'human',
        senderName: params.senderName,
        text: cleanText,
        timestamp: nowStr,
        createdAt: created?.createdAt || new Date().toISOString(),
        channel: params.channel,
        isUnread: false,
      };
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to send message:', err);
      return null;
    }
  }

  async markConversationAsRead(conversationId: string, messageIds: string[]): Promise<boolean> {
    try {
      const idsToPatch = new Set<string>();
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      if (messageIds && messageIds.length > 0) {
        for (const mid of messageIds) {
          if (!mid) continue;
          if (uuidRegex.test(mid)) {
            idsToPatch.add(mid);
          } else {
            try {
              const res = await this.fetchApi(
                `/rest/hotsbotMessages?filter[messageId][eq]=${encodeURIComponent(mid)}&limit=1`
              );
              const found = res?.data?.hotsbotMessages?.[0];
              if (found?.id) idsToPatch.add(found.id);
            } catch {}
          }
        }
      }

      if (conversationId) {
        try {
          const res = await this.fetchApi(
            `/rest/hotsbotMessages?filter[conversationId][eq]=${encodeURIComponent(conversationId)}&filter[isUnread][eq]=true&limit=100`
          );
          const unreadMsgs = res?.data?.hotsbotMessages || [];
          unreadMsgs.forEach((msg: any) => {
            if (msg?.id) idsToPatch.add(msg.id);
          });
        } catch (fetchErr) {
          console.warn('[HotsbotCrmService] Querying unread messages by conversationId failed:', fetchErr);
        }
      }

      if (idsToPatch.size === 0) return true;

      await Promise.all(
        Array.from(idsToPatch).map(async (msgId) => {
          await this.fetchApi(`/rest/hotsbotMessages/${msgId}`, {
            method: 'PATCH',
            body: JSON.stringify({ isUnread: false }),
          }).catch((err) => {
            console.warn(`[HotsbotCrmService] Failed to mark message ${msgId} as read:`, err);
          });
        })
      );
      return true;
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to mark messages as read:', err);
      return false;
    }
  }

  async setAiPaused(conversationId: string, isAiPaused: boolean): Promise<boolean> {
    try {
      const client = this.getClient();
      await client.mutation({
        updateHotsbotConversation: {
          __args: {
            id: conversationId,
            data: {
              isAiPaused: isAiPaused,
              botStatus: isAiPaused ? 'PAUSED' : 'ACTIVE',
            },
          },
          id: true,
        },
      });
      return true;
    } catch (err) {
      console.error('[HotsbotCrmService] Failed to toggle AI paused:', err);
      return false;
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
              domainName: c.domainName?.primaryLinkUrl || c.domainName || '',
              industry: c.industry || '',
              companySize: c.companySize || '',
              businessEmail: c.businessEmail || '',
              businessPhone: c.businessPhone || '',
              whatsappNumber: c.whatsappNumber || '',
              instagram: c.instagram || '',
              facebook: c.facebook || '',
              leads: c.leads || '',
              raw: c.raw || '',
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
      const fullPhone = phoneNum ? `${phoneCalling} ${phoneNum}`.trim() : '';

      return {
        id: p.id,
        firstName: fn,
        lastName: ln,
        fullName,
        jobTitle: p.jobTitle || '',
        avatarUrl: p.avatarUrl || '',
        primaryEmail: p.emails?.primaryEmail || '',
        primaryPhone: fullPhone,
        instagram: p.instagram || '',
        facebook: p.facebook || '',
        linkedin: p.linkedinLink?.primaryLinkUrl || '',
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
            email: p.emails?.primaryEmail || '',
            phone: p.phones?.primaryPhoneNumber
              ? `${p.phones.primaryPhoneCallingCode || ''} ${p.phones.primaryPhoneNumber}`.trim()
              : '',
            instagram: p.instagram || '',
            facebook: p.facebook || '',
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
        domainName: c.domainName?.primaryLinkUrl || c.domainName || '',
        industry: c.industry || '',
        companySize: c.companySize || '',
        address: c.address?.addressStreet1 || c.address?.addressCity || '',
        annualRevenue: c.annualRevenue?.amountMicros
          ? `$${(c.annualRevenue.amountMicros / 1000000).toLocaleString()}`
          : '',
        businessEmail: c.businessEmail || '',
        businessPhone: c.businessPhone || '',
        whatsappNumber: c.whatsappNumber || '',
        facebook: c.facebook || '',
        instagram: c.instagram || '',
        linkedin: c.linkedinLink?.primaryLinkUrl || '',
        raw: c.raw || '',
        leads: c.leads || '',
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
