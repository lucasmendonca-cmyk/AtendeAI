import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const WA = 'https://web.whatsapp.com/*';

function devKey(): string {
  return readFileSync(join(import.meta.dirname, 'keys', 'dev-public-key.txt'), 'utf8').trim();
}

export function buildManifest(version: string, opts: { store: boolean }): chrome.runtime.ManifestV3 {
  const manifest: chrome.runtime.ManifestV3 = {
    manifest_version: 3,
    name: 'AtendeAI',
    version,
    description: 'CRM e atendimento com chatbot de IA para sua equipe, direto no navegador. Funis, tarefas, respostas rápidas.',
    icons: { '16': 'icons/icon16.png', '32': 'icons/icon32.png', '48': 'icons/icon48.png', '128': 'icons/icon128.png' },
    action: { default_title: 'AtendeAI' },
    permissions: ['storage', 'unlimitedStorage', 'system.cpu', 'system.memory'],
    host_permissions: [WA],
    optional_host_permissions: ['https://api.anthropic.com/*', 'https://api.openai.com/*'],
    background: { service_worker: 'background.js' },
    content_scripts: [{ matches: [WA], js: ['content.js'], run_at: 'document_idle' }],
    web_accessible_resources: [{ resources: ['injected.js', 'panel.html', 'assets/*'], matches: [WA] }],
  };
  if (!opts.store) manifest.key = devKey();
  return manifest;
}
