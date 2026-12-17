import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { COMPANY_FACEBOOK_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_FACEBOOK_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
  type: FieldType.LINKS,
  name: 'facebook',
  label: 'Facebook',
  description: "Company's Facebook page",
  isNullable: true,
});
