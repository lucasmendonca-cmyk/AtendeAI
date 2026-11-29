import { describe, expect, test } from 'vitest';
import { buildManifest } from '../manifest.config';

describe('manifest', () => {
  test('manifest mínimo e válido', () => {
    const m = buildManifest('1.0.0', { store: false });
    expect(m.manifest_version).toBe(3);
    expect(m.name).toBe('AtendeAI');
    expect(m.permissions).toEqual(['storage', 'unlimitedStorage', 'system.cpu', 'system.memory']);
    expect(m.host_permissions).toEqual(['https://web.whatsapp.com/*']);
    expect(buildManifest('1.0.0', { store: true }).key).toBeUndefined();
    expect(m.name).not.toMatch(/whatsapp/i);
    expect(m.optional_host_permissions).toEqual(['https://api.anthropic.com/*', 'https://api.openai.com/*']);
    expect(m.background).toEqual({ service_worker: 'background.js' });
    expect(m.content_scripts?.[0].matches).toEqual(['https://web.whatsapp.com/*']);
    expect(m.content_scripts?.[0].js).toEqual(['content.js']);
    expect(m.content_scripts?.[0].run_at).toBe('document_idle');
    expect(m.web_accessible_resources?.[0].resources).toEqual(expect.arrayContaining(['injected.js', 'panel.html']));
    expect(m.web_accessible_resources?.[0].matches).toEqual(['https://web.whatsapp.com/*']);
    expect(typeof m.key).toBe('string');
    expect(m.action).toEqual({ default_title: 'AtendeAI' });
    expect(m.version).toBe('1.0.0');
    expect(m.description!.length).toBeLessThanOrEqual(132);
    expect(Object.keys(m.icons!)).toEqual(['16', '32', '48', '128']);
  });
});
