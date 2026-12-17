export type Channel = 'instagram' | 'whatsapp' | 'telegram' | 'web' | 'facebook' | 'tiktok';

export type ConversationStatus = 'needs_human' | 'ai_active' | 'assigned' | 'resolved';

export type MessageSenderType = 'customer' | 'ai' | 'human' | 'system';

export interface Message {
  id: string;
  messageId?: string;
  conversationId?: string;
  senderType: MessageSenderType;
  senderName: string;
  text: string;
  timestamp: string;
  createdAt?: string;
  channel: Channel;
  isUnread?: boolean;
  isInternalNote?: boolean;
  attachmentUrl?: string;
  createdById?: string;
  createdByName?: string;
  aiMetadata?: {
    model: string;
    confidence: number;
    intentDetected?: string;
  };
}

export interface CompanyDetails {
  id?: string;
  name?: string;
  address?: string;
  annualRevenue?: string;
  businessEmail?: string;
  businessPhone?: string;
  companySize?: string;
  domainName?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  industry?: string;
  raw?: string;
  whatsappNumber?: string;
  leads?: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  handleOrPhone: string;
  email?: string;
  location: string;
  company?: string;
  sentiment: 'positive' | 'neutral' | 'urgent' | 'negative';
  priority?: string;
  aiSummary: string;
  detectedIntent: string;
  language: string;
  tags: string[];
  assignedAgent?: string;
  notes: string[];

  // Connected Twenty CRM Person & Company Fields
  personId?: string;
  avatarUrl?: string;
  jobTitle?: string;
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  primaryEmail?: string;
  primaryPhone?: string;
  companyId?: string;
  companyDetails?: CompanyDetails;
  tasksCount?: number;
  opportunitiesCount?: number;
}

export interface Conversation {
  id: string;
  conversationId: string;
  customer: CustomerProfile;
  channel: Channel;
  status: ConversationStatus;
  unreadCount: number;
  lastMessageTime: string;
  lastMessageDate?: string;
  lastMessageText: string;
  isAiPaused: boolean;
  messages: Message[];
  updatedAt?: string;
  createdAt?: string;
}

export interface PersonFullRecord {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  jobTitle?: string;
  avatarUrl?: string;
  primaryEmail?: string;
  primaryPhone?: string;
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  companyId?: string;
  companyName?: string;
  companyDetails?: CompanyDetails;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
  createdBy?: string;
  updatedBy?: string;
  conversations?: Conversation[];
  messages?: Message[];
}

export interface CompanyFullRecord {
  id: string;
  name: string;
  domainName?: string;
  industry?: string;
  companySize?: string;
  address?: string;
  annualRevenue?: string;
  businessEmail?: string;
  businessPhone?: string;
  whatsappNumber?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  raw?: string;
  leads?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
  people?: {
    id: string;
    name: string;
    jobTitle?: string;
    avatarUrl?: string;
    email?: string;
    phone?: string;
    instagram?: string;
    facebook?: string;
  }[];
  conversations?: Conversation[];
}

export interface CurrentAgentProfile {
  id: string;
  userId?: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email?: string;
  avatarUrl?: string;
}
