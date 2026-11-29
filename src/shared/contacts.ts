export const SUPPORT = {
  whatsapp: '5531997980757',
  whatsappDisplay: '(31) 99798-0757',
  email: 'lucasmendonca@gmail.com',
  site: 'lucasmendonca.ia.br',
} as const;

export function supportMessage(kind: 'comprar' | 'renovar', machineKey: string): string {
  const verbo = kind === 'comprar' ? 'comprar' : 'renovar';
  return `Olá! Quero ${verbo} a licença do AtendeAI. Chave do PC: ${machineKey}`;
}
