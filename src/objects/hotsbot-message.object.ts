import { defineObject, FieldType, RelationType, STANDARD_OBJECT } from 'twenty-sdk/define';

import {
  HOTSBOT_MESSAGE_AI_CONFIDENCE_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_AI_MODEL_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_ATTACHMENT_URL_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_CHANNEL_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_CONTENT_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_CONVERSATION_ID_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_DELIVERY_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_DIRECTION_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_ERROR_DETAILS_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_EXTERNAL_MESSAGE_ID_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_IS_INTERNAL_NOTE_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_IS_UNREAD_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_MESSAGE_ID_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_MESSAGE_TYPE_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_OBJECT_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_SENDER_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_SENDER_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_SENDER_TYPE_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_SENT_AT_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_PERSON_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_MESSAGES_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: HOTSBOT_MESSAGE_OBJECT_UNIVERSAL_IDENTIFIER,
  nameSingular: 'hotsbotMessage',
  namePlural: 'hotsbotMessages',
  labelSingular: 'Message',
  labelPlural: 'Messages',
  description: 'Mesaj geçmişi - konuşmanın içindeki her mesaj',
  icon: 'IconMessage',
  labelIdentifierFieldMetadataUniversalIdentifier:
    HOTSBOT_MESSAGE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    // 1. Message Name
    {
      universalIdentifier: HOTSBOT_MESSAGE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Message Name',
      defaultValue: "''",
    },
    // 2. Message ID (Benzersiz mesaj ID'si)
    {
      universalIdentifier: HOTSBOT_MESSAGE_MESSAGE_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'messageId',
      label: 'Message ID',
      defaultValue: "''",
    },
    // 3. Conversation (Mesajın ait olduğu konuşma ID'si)
    {
      universalIdentifier: HOTSBOT_MESSAGE_CONVERSATION_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'conversationId',
      label: 'Conversation ID',
      defaultValue: "''",
    },
    // 4. Content (Mesaj içeriği / Long Text)
    {
      universalIdentifier: HOTSBOT_MESSAGE_CONTENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'content',
      label: 'Content',
      defaultValue: "''",
    },
    // 5. Direction (Inbound, Outbound)
    {
      universalIdentifier: HOTSBOT_MESSAGE_DIRECTION_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'direction',
      label: 'Direction',
      defaultValue: "'INBOUND'",
      options: [
        { value: 'INBOUND', label: 'Inbound', color: 'sky', position: 0 },
        { value: 'OUTBOUND', label: 'Outbound', color: 'green', position: 1 },
      ],
    },
    // 6. Sender Type (Customer, Bot, Agent, System)
    {
      universalIdentifier: HOTSBOT_MESSAGE_SENDER_TYPE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'senderType',
      label: 'Sender Type',
      defaultValue: "'CUSTOMER'",
      options: [
        { value: 'CUSTOMER', label: 'Customer', color: 'blue', position: 0 },
        { value: 'BOT', label: 'Bot', color: 'purple', position: 1 },
        { value: 'AGENT', label: 'Agent', color: 'green', position: 2 },
        { value: 'SYSTEM', label: 'System', color: 'gray', position: 3 },
      ],
    },
    // 7. Sender (Gönderen kişi)
    {
      universalIdentifier: HOTSBOT_MESSAGE_SENDER_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'sender',
      label: 'Sender',
      defaultValue: "''",
    },
    // 8. Channel (Instagram, WhatsApp, Telegram, Website, Facebook, TikTok)
    {
      universalIdentifier: HOTSBOT_MESSAGE_CHANNEL_FIELD_UNIVERSAL_IDENTIFIER,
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
    // 9. Message Type (Text, Image, Audio, Video, File, Other)
    {
      universalIdentifier: HOTSBOT_MESSAGE_MESSAGE_TYPE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'messageType',
      label: 'Message Type',
      defaultValue: "'TEXT'",
      options: [
        { value: 'TEXT', label: 'Text', color: 'blue', position: 0 },
        { value: 'IMAGE', label: 'Image', color: 'green', position: 1 },
        { value: 'AUDIO', label: 'Audio', color: 'purple', position: 2 },
        { value: 'VIDEO', label: 'Video', color: 'tomato', position: 3 },
        { value: 'FILE', label: 'File', color: 'amber', position: 4 },
        { value: 'OTHER', label: 'Other', color: 'gray', position: 5 },
      ],
    },
    // 10. Sent At (Gönderilme zamanı)
    {
      universalIdentifier: HOTSBOT_MESSAGE_SENT_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'sentAt',
      label: 'Sent At',
      defaultValue: "''",
    },
    // 11. Delivery Status (Pending, Sent, Delivered, Read, Failed)
    {
      universalIdentifier: HOTSBOT_MESSAGE_DELIVERY_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'deliveryStatus',
      label: 'Delivery Status',
      defaultValue: "'DELIVERED'",
      options: [
        { value: 'PENDING', label: 'Pending', color: 'gray', position: 0 },
        { value: 'SENT', label: 'Sent', color: 'blue', position: 1 },
        { value: 'DELIVERED', label: 'Delivered', color: 'sky', position: 2 },
        { value: 'READ', label: 'Read', color: 'green', position: 3 },
        { value: 'FAILED', label: 'Failed', color: 'red', position: 4 },
      ],
    },
    // 12. External Message ID (Kanal sağlayıcısındaki mesaj ID'si)
    {
      universalIdentifier: HOTSBOT_MESSAGE_EXTERNAL_MESSAGE_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'externalMessageId',
      label: 'External Message ID',
      defaultValue: "''",
    },
    // 13. Attachment URL (Ek dosya bağlantısı)
    {
      universalIdentifier: HOTSBOT_MESSAGE_ATTACHMENT_URL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'attachmentUrl',
      label: 'Attachment URL',
      defaultValue: "''",
    },
    // 14. Error Details (Gönderim hatası varsa açıklama)
    {
      universalIdentifier: HOTSBOT_MESSAGE_ERROR_DETAILS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'errorDetails',
      label: 'Error Details',
      defaultValue: "''",
    },
    // 15. Is Unread (Okunmamış mesaj bayrağı)
    {
      universalIdentifier: HOTSBOT_MESSAGE_IS_UNREAD_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isUnread',
      label: 'Is Unread',
      defaultValue: false,
    },


    // Relation to Person
    {
      universalIdentifier: HOTSBOT_MESSAGE_PERSON_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.RELATION,
      name: 'person',
      label: 'Person',
      relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT.person.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: PERSON_MESSAGES_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        joinColumnName: 'personId',
      },
    },
    // Backward compatibility fields
    {
      universalIdentifier: HOTSBOT_MESSAGE_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'text',
      label: 'Text',
      defaultValue: "''",
    },
    {
      universalIdentifier: HOTSBOT_MESSAGE_SENDER_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'senderName',
      label: 'Sender Name',
      defaultValue: "''",
    },
    {
      universalIdentifier: HOTSBOT_MESSAGE_AI_MODEL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'aiModel',
      label: 'AI Model',
      defaultValue: "''",
    },
    {
      universalIdentifier: HOTSBOT_MESSAGE_AI_CONFIDENCE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'aiConfidence',
      label: 'AI Confidence',
      defaultValue: 0,
    },
    {
      universalIdentifier: HOTSBOT_MESSAGE_IS_INTERNAL_NOTE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isInternalNote',
      label: 'Is Internal Note',
      defaultValue: false,
    },
  ],
});
