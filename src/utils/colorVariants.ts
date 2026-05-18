import type { CSSProperties } from 'react';

export type ColorVariant = 'primary' | 'secondary' | 'tertiary';

export const VARIANT_TOKENS: Record<ColorVariant, { background: string; color: string }> = {
  primary: { background: '#cfe2ff', color: '#084298' },
  secondary: { background: '#e2d9f3', color: '#432874' },
  tertiary: { background: '#d1ecf1', color: '#0c5460' },
};

export function variantStyle(variant: ColorVariant): Pick<CSSProperties, 'background' | 'color'> {
  return VARIANT_TOKENS[variant];
}
