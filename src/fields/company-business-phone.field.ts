import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { COMPANY_BUSINESS_PHONE_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_BUSINESS_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
  type: FieldType.PHONES,
  name: 'businessPhone',
  label: 'Business Phone',
  description: "Company's main business phone number",
  isNullable: true,
});
