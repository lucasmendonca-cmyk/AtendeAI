import type { Config } from 'tailwindcss';
export default { content: ['./pages/*.html', './src/**/*.{ts,tsx}'], theme: { extend: { colors: { primary: 'var(--aa-primary)', accent: 'var(--aa-accent)', surface: 'var(--aa-bg)', ink: 'var(--aa-text)' } } }, plugins: [] } satisfies Config;
