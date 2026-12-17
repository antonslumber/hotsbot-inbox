import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { COMPANY_RAW_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_RAW_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
  type: FieldType.RAW_JSON,
  name: 'raw',
  label: 'Raw',
  description: 'Raw metadata, notes or external JSON payload',
  isNullable: true,
});
