import { defineObject, FieldType, RelationType, STANDARD_OBJECT } from 'twenty-sdk/define';

import {
  HOTSBOT_LEAD_AMOUNT_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_LEAD_COMPANY_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_LEAD_NOTES_FIELD_UNIVERSAL_IDENTIFIER,
  HOTSBOT_LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
  HOTSBOT_LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_LEADS_FIELD_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: HOTSBOT_LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
  nameSingular: 'hotsbotLead',
  namePlural: 'hotsbotLeads',
  labelSingular: 'Lead',
  labelPlural: 'Leads',
  description: 'Customer leads and sales prospects linked to companies',
  icon: 'IconTarget',
  labelIdentifierFieldMetadataUniversalIdentifier:
    HOTSBOT_LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: HOTSBOT_LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Lead Name',
      defaultValue: "''",
    },
    {
      universalIdentifier: HOTSBOT_LEAD_COMPANY_RELATION_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.RELATION,
      name: 'company',
      label: 'Company',
      relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: COMPANY_LEADS_FIELD_UNIVERSAL_IDENTIFIER,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        joinColumnName: 'companyId',
      },
    },
    {
      universalIdentifier: HOTSBOT_LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      defaultValue: "'NEW'",
      options: [
        { value: 'NEW', label: 'New', color: 'blue', position: 0 },
        { value: 'QUALIFIED', label: 'Qualified', color: 'sky', position: 1 },
        { value: 'IN_PROGRESS', label: 'In Progress', color: 'orange', position: 2 },
        { value: 'CLOSED_WON', label: 'Closed Won', color: 'green', position: 3 },
        { value: 'CLOSED_LOST', label: 'Closed Lost', color: 'gray', position: 4 },
      ],
    },
    {
      universalIdentifier: HOTSBOT_LEAD_AMOUNT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'amount',
      label: 'Amount',
      defaultValue: 0,
    },
    {
      universalIdentifier: HOTSBOT_LEAD_NOTES_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'notes',
      label: 'Notes',
      defaultValue: "''",
    },
  ],
});

