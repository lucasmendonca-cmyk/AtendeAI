// Coleta os dados do PC que formam a "chave do PC" (ver machineKeyFromRaw em core.ts).
import { newId } from '../shared/ids';
import type { HwRaw } from './core';

const INSTALL_ID_KEY = 'installId';

async function installId(): Promise<string> {
  const got = await chrome.storage.local.get(INSTALL_ID_KEY);
  const existing = got[INSTALL_ID_KEY];
  if (typeof existing === 'string' && existing) return existing;
  const id = newId();
  await chrome.storage.local.set({ [INSTALL_ID_KEY]: id });
  return id;
}

/** Renderer da placa de vídeo (WebGL). Vazio se indisponível. */
function webglRenderer(): string {
  try {
    if (typeof OffscreenCanvas === 'undefined') return '';
    const gl = new OffscreenCanvas(1, 1).getContext('webgl') as WebGLRenderingContext | null;
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    if (!gl || !ext) return '';
    return String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '');
  } catch {
    return '';
  }
}

export async function collectHwRaw(): Promise<HwRaw> {
  const [cpu, mem, platform, guid] = await Promise.all([
    chrome.system.cpu.getInfo(),
    chrome.system.memory.getInfo(),
    chrome.runtime.getPlatformInfo(),
    installId(),
  ]);
  return {
    cpu: cpu.modelName + '|' + cpu.numOfProcessors,
    board: platform.os + '|' + platform.arch + '|' + mem.capacity,
    disk: webglRenderer(),
    guid,
  };
}
