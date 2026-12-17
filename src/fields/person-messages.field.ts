import { defineField, FieldType, RelationType, STANDARD_OBJECT } from 'twenty-sdk/define';
import {
  HOTSBOT_MESSAGE_OBJECT_UNIVERSAL_IDENTIFIER,
  HOTSBOT_MESSAGE_PERSON_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_MESSAGES_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: PERSON_MESSAGES_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.person.universalIdentifier,
  type: FieldType.RELATION,
  name: 'messages',
  label: 'Messages',
  description: 'Chat messages sent by or linked to this person',
  relationTargetObjectMetadataUniversalIdentifier: HOTSBOT_MESSAGE_OBJECT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: HOTSBOT_MESSAGE_PERSON_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
