import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { COMPANY_SIZE_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_SIZE_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
  type: FieldType.SELECT,
  name: 'companySize',
  label: 'Company Size',
  description: 'Number of employees or company scale',
  isNullable: true,
  options: [
    { value: 'SIZE_1_5', label: '1–5', color: 'sky', position: 0 },
    { value: 'SIZE_6_20', label: '6–20', color: 'blue', position: 1 },
    { value: 'SIZE_21_50', label: '21–50', color: 'purple', position: 2 },
    { value: 'SIZE_51_200', label: '51–200', color: 'orange', position: 3 },
    { value: 'SIZE_200_PLUS', label: '200+', color: 'green', position: 4 },
  ],
});
