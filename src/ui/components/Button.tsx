import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'ghost' | 'danger';
const STYLES: Record<Variant, string> = {
  primary: 'bg-primary text-white hover:opacity-90',
  ghost: 'bg-white text-ink border border-gray-300 hover:bg-gray-50',
  danger: 'bg-white text-red-700 border border-red-300 hover:bg-red-50',
};

export function Button({ variant = 'primary', className = '', type = 'button', ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type={type} className={`rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-50 ${STYLES[variant]} ${className}`} {...rest} />;
}
