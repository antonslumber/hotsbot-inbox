import defaultRole from '../default-role';
import hotsbotWebhook from '../logic-functions/hotsbot-webhook';

describe('Security Architecture & Access Controls', () => {
  it('should enforce Principle of Least Privilege on default application role', () => {
    const roleConfig = (defaultRole as any).config ?? defaultRole;

    // Blanket permissions must be disabled
    expect(roleConfig.canReadAllObjectRecords).toBe(false);
    expect(roleConfig.canUpdateAllObjectRecords).toBe(false);
    expect(roleConfig.canSoftDeleteAllObjectRecords).toBe(false);
    expect(roleConfig.canDestroyAllObjectRecords).toBe(false);

    // Object permissions must be explicitly scoped
    expect(roleConfig.objectPermissions).toBeDefined();
    expect(roleConfig.objectPermissions?.length).toBe(4);

    const objectIds = roleConfig.objectPermissions?.map((p: any) => p.objectUniversalIdentifier);
    expect(objectIds).toContain('c0c427d2-75c9-4dca-8496-01e33bb1facf'); // HotsbotConversation
    expect(objectIds).toContain('90a767d9-d308-44b9-88d6-f6a636345d66'); // HotsbotMessage
    expect(objectIds).toContain('20202020-e674-48e5-a542-72570eee7213'); // Person
    expect(objectIds).toContain('20202020-b374-4779-a561-80086cb2e17f'); // Company
  });

  it('should enforce authentication on webhook trigger settings', () => {
    const fnConfig = (hotsbotWebhook as any).config ?? hotsbotWebhook;
    expect(fnConfig.httpRouteTriggerSettings).toBeDefined();
    expect(fnConfig.httpRouteTriggerSettings?.isAuthRequired).toBe(true);
    expect(fnConfig.httpRouteTriggerSettings?.httpMethod).toBe('POST');
    expect(fnConfig.httpRouteTriggerSettings?.path).toBe('/hotsbot-webhook');
  });

  it('should not forward sensitive credential headers to logic functions', () => {
    const fnConfig = (hotsbotWebhook as any).config ?? hotsbotWebhook;
    const headers = fnConfig.httpRouteTriggerSettings?.forwardedRequestHeaders ?? [];
    expect(headers).not.toContain('authorization');
    expect(headers).not.toContain('cookie');
    expect(headers).toContain('x-hotsbot-secret');
    expect(headers).toContain('x-hub-signature-256');
  });
});
