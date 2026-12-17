import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { COMPANY_WHATSAPP_NUMBER_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_WHATSAPP_NUMBER_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
  type: FieldType.PHONES,
  name: 'whatsappNumber',
  label: 'Whatsapp Number',
  description: 'Official WhatsApp Business contact number',
  isNullable: true,
});
