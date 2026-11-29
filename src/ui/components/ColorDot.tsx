export function ColorDot({ color, title }: { color: string | null; title?: string }) {
  return <span title={title} className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-gray-300" style={{ background: color ?? 'transparent' }} />;
}
