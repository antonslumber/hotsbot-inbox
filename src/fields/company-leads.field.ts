import { defineField, FieldType, RelationType, STANDARD_OBJECT } from 'twenty-sdk/define';
import {
  COMPANY_LEADS_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_LEAD_COMPANY_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_LEADS_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'leads',
  label: 'Leads',
  description: 'Associated leads or prospects',
  relationTargetObjectMetadataUniversalIdentifier: HOTSBOT_LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: HOTSBOT_LEAD_COMPANY_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
