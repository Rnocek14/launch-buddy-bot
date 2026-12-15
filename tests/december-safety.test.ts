import { describe, test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
const read = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const edge = (name: string) => read('supabase/functions/' + name + '/index.ts');

describe('December security regression guards (source contracts)', () => {
  test('unconfigured paid broker adapters cannot report clean or enter actual scan coverage', () => {
    const code = edge('scan-brokers');
    const branch = code.slice(code.indexOf('if (!pattern) {'), code.indexOf('if (!pattern) {') + 900);
    expect(branch).toContain("status_v2: 'unknown'");
    expect(branch).not.toContain("status_v2: 'not_found'");
    expect(code).toContain('Object.prototype.hasOwnProperty.call(brokerPatterns, broker.slug)');
    expect(code).toContain('brokerCount = brokers.length');
    expect(code).toContain('skipped_brokers: skippedBrokers');
  });
  test('shared contact mutations are fail-closed and tied to the validated address', () => {
    const code = edge('validate-email-contact');
    expect(code).toContain('roleError || isAdmin !== true');
    expect(code.indexOf('roleError || isAdmin !== true')).toBeLessThan(code.indexOf('const adminClient ='));
    expect(code).toContain('.eq("value", email)');
    expect(code).toContain('.eq("contact_type", "email")');
  });
  test('cleanup reports success only on explicit acknowledgement and provider id', () => {
    const code = read('src/components/CleanUpWizard.tsx');
    expect(code).toContain('body: { service_id: item.serviceId }');
    expect(code).toContain('data?.success !== true || !data?.email_id');
  });
  test('OAuth callbacks do not store plaintext as a fallback', () => {
    const gmail = edge('gmail-oauth-callback');
    expect(gmail).not.toContain('encryptedAccessToken = tokens.access_token');
    expect(gmail).toContain('tokens_encrypted: true');
    expect(gmail).toContain('refusing to store Gmail connection');
    const outlook = edge('outlook-oauth-callback');
    expect(outlook.indexOf('connectionData.tokens_encrypted !== true')).toBeLessThan(outlook.indexOf('.update({'));
  });
  test('all three scan paths encrypt new access and refresh tokens', () => {
    for (const name of ['scan-email', 'scan-all-emails', 'scheduled-rescan']) {
      const code = edge(name);
      expect(code).toContain('access_token: await encrypt(tokenData.access_token)');
      expect(code).toContain('refresh_token: await encrypt(tokenData.refresh_token)');
      expect(code).not.toContain('await decrypt(tokenData.access_token)');
    }
  });
  test('deletion requests use confirmed authentication email, not editable profile email', () => {
    const code = edge('send-deletion-request');
    expect(code).toContain('userData.user.email_confirmed_at');
    expect(code).toContain('!isOwnEmail(account_identifier)');
    expect(code).toContain('!isOwnEmail(identifierData.value)');
    expect(code).toContain('cc: [verifiedEmail]');
    expect(code).toContain('reply_to: verifiedEmail');
    expect(code).not.toContain('profile.email || user.email');
  });
  test('privileged scheduled jobs require private credentials', () => {
    const scheduled = edge('scheduled-rescan');
    expect(scheduled).toContain('if (!internal) return new Response');
    expect(scheduled).toContain("Deno.env.get('EMAIL_SECRET')");
    const alert = edge('send-exposure-alert');
    expect(alert).toContain('if (!isInternalCaller(req))');
    expect(alert).toContain('if (emailSecret && req.headers.get("x-email-secret") === emailSecret)');
  });
});
