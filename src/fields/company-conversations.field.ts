import { defineField, FieldType, RelationType, STANDARD_OBJECT } from 'twenty-sdk/define';
import {
  COMPANY_CONVERSATIONS_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_COMPANY_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_CONVERSATION_OBJECT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_CONVERSATIONS_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'conversations',
  label: 'Conversations',
  description: 'Inbox conversations linked to this company',
  relationTargetObjectMetadataUniversalIdentifier: HOTSBOT_CONVERSATION_OBJECT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: HOTSBOT_CONVERSATION_COMPANY_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
