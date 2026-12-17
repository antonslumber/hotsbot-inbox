import { defineObject, FieldType, RelationType, STANDARD_OBJECT } from 'twenty-sdk/define';

import {
  HOTSBOT_CONVERSATION_AI_SUMMARY_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_ASSIGNED_AGENT_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_ASSIGNED_TO_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_BOT_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_CHANNEL_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_COMPANY_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_CONTACT_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_CONVERSATION_ID_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_CUSTOMER_IDENTIFIER_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_DETECTED_INTENT_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_EXTERNAL_THREAD_ID_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_HANDLE_OR_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_INTENT_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_IS_AI_PAUSED_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_LANGUAGE_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_OBJECT_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_PRIORITY_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_RESOLVED_AT_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_SENTIMENT_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_PERSON_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_COMPANY_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_CONVERSATIONS_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_CONVERSATIONS_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: HOTSBOT_CONVERSATION_OBJECT_UNIVERSAL_IDENTIFIER,
  nameSingular: 'hotsbotConversation',
  namePlural: 'hotsbotConversations',
  labelSingular: 'Conversation',
  labelPlural: 'Conversations',
  description: 'Müştəri söhbətləri və AI/insan inbox qeydləri',
  icon: 'IconMessages',
  labelIdentifierFieldMetadataUniversalIdentifier:
    HOTSBOT_CONVERSATION_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    // 1. Conversation Name (e.g. "Instagram — Aysel Məmmədova")
    {
      universalIdentifier: HOTSBOT_CONVERSATION_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Conversation Name',
      defaultValue: "''",
    },
    // 2. Conversation ID (Chatbot platformundaki benzersiz ID)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_CONVERSATION_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'conversationId',
      label: 'Conversation ID',
      defaultValue: "''",
    },
    // 3. Contact (Konuşan müşteri)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_CONTACT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'contact',
      label: 'Contact',
      defaultValue: "''",
    },
    // 4. Company (İlgili işletme)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_COMPANY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'company',
      label: 'Company',
      defaultValue: "''",
    },
    // 5. Channel (Instagram, WhatsApp, Telegram, Website, Facebook, TikTok)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_CHANNEL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'channel',
      label: 'Channel',
      defaultValue: "'WHATSAPP'",
      options: [
        { value: 'INSTAGRAM', label: 'Instagram', color: 'purple', position: 0 },
        { value: 'WHATSAPP', label: 'WhatsApp', color: 'green', position: 1 },
        { value: 'TELEGRAM', label: 'Telegram', color: 'sky', position: 2 },
        { value: 'WEBSITE', label: 'Website', color: 'blue', position: 3 },
        { value: 'FACEBOOK', label: 'Facebook', color: 'blue', position: 4 },
        { value: 'TIKTOK', label: 'TikTok', color: 'gray', position: 5 },
      ],
    },
    // 6. Status (Open, Pending, Resolved, Closed)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      defaultValue: "'OPEN'",
      options: [
        { value: 'OPEN', label: 'Open', color: 'green', position: 0 },
        { value: 'PENDING', label: 'Pending', color: 'orange', position: 1 },
        { value: 'RESOLVED', label: 'Resolved', color: 'blue', position: 2 },
        { value: 'CLOSED', label: 'Closed', color: 'gray', position: 3 },
      ],
    },
    // 7. Priority (Low, Normal, High, Urgent)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_PRIORITY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'priority',
      label: 'Priority',
      defaultValue: "'NORMAL'",
      options: [
        { value: 'LOW', label: 'Low', color: 'gray', position: 0 },
        { value: 'NORMAL', label: 'Normal', color: 'blue', position: 1 },
        { value: 'HIGH', label: 'High', color: 'orange', position: 2 },
        { value: 'URGENT', label: 'Urgent', color: 'red', position: 3 },
      ],
    },
    // 8. Assigned To (Konuşmadan sorumlu ekip üyesi)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_ASSIGNED_TO_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'assignedTo',
      label: 'Assigned To',
      defaultValue: "''",
    },
    // 9. Customer Identifier (Kanal kullanıcı ID'si veya platform ID'si)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_CUSTOMER_IDENTIFIER_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'customerIdentifier',
      label: 'Customer Identifier',
      defaultValue: "''",
    },
    // 14. Bot Status (Active, Paused, Human Handoff)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_BOT_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'botStatus',
      label: 'Bot Status',
      defaultValue: "'ACTIVE'",
      options: [
        { value: 'ACTIVE', label: 'Active', color: 'green', position: 0 },
        { value: 'PAUSED', label: 'Paused', color: 'orange', position: 1 },
        { value: 'HUMAN_HANDOFF', label: 'Human Handoff', color: 'red', position: 2 },
      ],
    },
    // 15. Intent (Order, Reservation, Support, Pricing, Other)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_INTENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'intent',
      label: 'Intent',
      defaultValue: "'SUPPORT'",
      options: [
        { value: 'ORDER', label: 'Order', color: 'green', position: 0 },
        { value: 'RESERVATION', label: 'Reservation', color: 'purple', position: 1 },
        { value: 'SUPPORT', label: 'Support', color: 'blue', position: 2 },
        { value: 'PRICING', label: 'Pricing', color: 'amber', position: 3 },
        { value: 'OTHER', label: 'Other', color: 'gray', position: 4 },
      ],
    },
    // 16. External Thread ID (Harici platformdaki sohbet/thread ID'si)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_EXTERNAL_THREAD_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'externalThreadId',
      label: 'External Thread ID',
      defaultValue: "''",
    },
    // 17. Resolved At (Çözülme zamanı)
    {
      universalIdentifier: HOTSBOT_CONVERSATION_RESOLVED_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'resolvedAt',
      label: 'Resolved At',
      defaultValue: "''",
    },


    // Relations to People and Companies
    {
      universalIdentifier: HOTSBOT_CONVERSATION_PERSON_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.RELATION,
      name: 'person',
      label: 'Person',
      relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT.person.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: PERSON_CONVERSATIONS_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        joinColumnName: 'personId',
      },
    },
    {
      universalIdentifier: HOTSBOT_CONVERSATION_COMPANY_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.RELATION,
      name: 'companyRecord',
      label: 'Company Record',
      relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: COMPANY_CONVERSATIONS_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        joinColumnName: 'companyRecordId',
      },
    },
    // Backward compatibility fields
    {
      universalIdentifier: HOTSBOT_CONVERSATION_HANDLE_OR_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'handleOrPhone',
      label: 'Handle or Phone',
      defaultValue: "''",
    },
    {
      universalIdentifier: HOTSBOT_CONVERSATION_IS_AI_PAUSED_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isAiPaused',
      label: 'Is AI Paused',
      defaultValue: false,
    },
    {
      universalIdentifier: HOTSBOT_CONVERSATION_AI_SUMMARY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'aiSummary',
      label: 'AI Summary',
      defaultValue: "''",
    },
    {
      universalIdentifier: HOTSBOT_CONVERSATION_DETECTED_INTENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'detectedIntent',
      label: 'Detected Intent',
      defaultValue: "''",
    },
    {
      universalIdentifier: HOTSBOT_CONVERSATION_LANGUAGE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'language',
      label: 'Language',
      defaultValue: "'AZ'",
      options: [
        { value: 'AZ', label: 'Azerbaijani (AZ)', color: 'blue', position: 0 },
        { value: 'RU', label: 'Russian (RU)', color: 'tomato', position: 1 },
        { value: 'EN', label: 'English (EN)', color: 'purple', position: 2 },
      ],
    },
    {
      universalIdentifier: HOTSBOT_CONVERSATION_SENTIMENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'sentiment',
      label: 'Sentiment',
      defaultValue: "'NEUTRAL'",
      options: [
        { value: 'POSITIVE', label: 'Positive', color: 'green', position: 0 },
        { value: 'NEUTRAL', label: 'Neutral', color: 'gray', position: 1 },
        { value: 'NEGATIVE', label: 'Negative', color: 'red', position: 2 },
      ],
    },
    {
      universalIdentifier: HOTSBOT_CONVERSATION_ASSIGNED_AGENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'assignedAgent',
      label: 'Assigned Agent',
      defaultValue: "''",
    },
  ],
});
