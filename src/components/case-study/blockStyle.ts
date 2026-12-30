import type { CSSProperties } from 'react';

// Optional per-block style overrides, stored in block.data.style and applied
// by the public renderer. Every field is optional — absent fields fall back to
// the existing defaults, so older case studies render unchanged.
export interface BlockStyle {
  // Text
  fontFamily?: 'default' | 'serif' | 'sans' | 'mono' | 'display' | 'inter' | 'elegant' | 'modern' | 'clean' | 'editorial';
  fontWeight?: 'regular' | 'bold';
  fontSize?: number;
  fontSizeTablet?: number;
  fontSizeMobile?: number;
  responsiveFontSize?: boolean;
  textColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  italic?: boolean;
  underline?: boolean;
  letterSpacing?: number;
  // Image
  width?: number;
  tabletWidth?: number;
  mobileWidth?: number;
  height?: number;
  aspectRatio?: string;
  align?: 'left' | 'center' | 'right';
  objectFit?: 'cover' | 'contain';
  borderRadius?: number;
  opacity?: number;
  shadow?: 'none' | 'sm' | 'md' | 'lg';
  borderWidth?: number;
  borderColor?: string;
  caption?: string;
  lightbox?: boolean;
  // Section
  bgColor?: string;
  paddingY?: number;
  contentWidth?: 'default' | 'narrow' | 'normal' | 'wide' | 'full';
}

export function getStyle(data: Record<string, unknown>): BlockStyle {
  const s = data.style;
  return s && typeof s === 'object' ? (s as BlockStyle) : {};
}

export const FONT_STACKS: Record<NonNullable<BlockStyle['fontFamily']>, string> = {
  default: 'inherit',
  serif: 'Georgia, "Times New Roman", serif',
  sans: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  display: '"Playfair Display", Georgia, serif',
  inter: '"Inter", system-ui, sans-serif',
  elegant: '"Cormorant Garamond", Georgia, serif',
  modern: '"Montserrat", "Helvetica Neue", Arial, sans-serif',
  clean: '"Source Sans 3", "Segoe UI", sans-serif',
  editorial: '"DM Serif Display", Georgia, serif',
};

export const SHADOWS: Record<NonNullable<BlockStyle['shadow']>, string> = {
  none: 'none',
  sm: '0 2px 8px rgba(0,0,0,0.35)',
  md: '0 8px 24px rgba(0,0,0,0.45)',
  lg: '0 16px 48px rgba(0,0,0,0.6)',
};

export const CONTENT_WIDTHS: Record<NonNullable<BlockStyle['contentWidth']>, number | null> = {
  default: null,
  narrow: 640,
  normal: 800,
  wide: 1024,
  full: null,
};

export function textCss(s: BlockStyle): CSSProperties {
  const css: CSSProperties = {};
  if (s.fontFamily && s.fontFamily !== 'default') css.fontFamily = FONT_STACKS[s.fontFamily];
  if (s.fontWeight === 'bold') css.fontWeight = 700;
  if (s.fontWeight === 'regular') css.fontWeight = 400;
  if (s.fontSize && s.fontSize > 0) {
    css.fontSize = s.responsiveFontSize
      ? `clamp(${Math.round(s.fontSize * 0.7)}px, ${(s.fontSize / 14).toFixed(2)}vw, ${s.fontSize}px)`
      : `${s.fontSize}px`;
  }
  if (s.textColor) css.color = s.textColor;
  if (s.textAlign) css.textAlign = s.textAlign;
  if (s.italic) css.fontStyle = 'italic';
  if (s.underline) css.textDecoration = 'underline';
  if (typeof s.letterSpacing === 'number' && s.letterSpacing !== 0) css.letterSpacing = `${s.letterSpacing}px`;
  return css;
}

export function sectionCss(s: BlockStyle): CSSProperties {
  const css: CSSProperties = {};
  if (s.bgColor) css.backgroundColor = s.bgColor;
  if (typeof s.paddingY === 'number' && s.paddingY !== 0) css.paddingTop = css.paddingBottom = `${s.paddingY}px`;
  return css;
}

export function contentWidthCss(s: BlockStyle): CSSProperties {
  const max = s.contentWidth ? CONTENT_WIDTHS[s.contentWidth] : null;
  if (s.contentWidth === 'full') return { maxWidth: '100%' };
  if (max) return { maxWidth: `${max}px`, marginInline: 'auto' };
  return {};
}

export function imageCss(s: BlockStyle): CSSProperties {
  const css: CSSProperties = {};
  if (s.aspectRatio && s.aspectRatio !== 'auto') css.aspectRatio = s.aspectRatio.replace(/:/g, '/');
  if (typeof s.height === 'number' && s.height > 0) {
    css.height = `${s.height}px`;
    css.width = 'auto';
    css.maxWidth = '100%';
  }
  if (s.objectFit) css.objectFit = s.objectFit;
  if (typeof s.borderRadius === 'number') css.borderRadius = `${s.borderRadius}px`;
  if (typeof s.opacity === 'number' && s.opacity < 100) css.opacity = s.opacity / 100;
  if (s.shadow && s.shadow !== 'none') css.boxShadow = SHADOWS[s.shadow];
  if (typeof s.borderWidth === 'number' && s.borderWidth > 0) {
    css.border = `${s.borderWidth}px solid ${s.borderColor || '#ffffff33'}`;
  }
  return css;
}

// Image alignment: wrapper text-align + inline-block media.
export function alignCss(s: BlockStyle): CSSProperties {
  if (!s.align || s.align === 'center') return { textAlign: 'center' };
  return { textAlign: s.align };
}

// Responsive widths and per-breakpoint font sizes cannot be plain inline
// styles, so each styled block injects a tiny scoped rule set keyed by a
// unique wrapper id.
export function responsiveStyleTag(id: string, s: BlockStyle): string | null {
  const pct = (v: number | undefined) =>
    typeof v === 'number' && v > 0 && v < 100 ? Math.max(5, Math.min(100, v)) : null;
  const desktop = pct(s.width);
  const tablet = pct(s.tabletWidth);
  const mobile = pct(s.mobileWidth);
  const fontTablet = typeof s.fontSizeTablet === 'number' && s.fontSizeTablet > 0 ? s.fontSizeTablet : null;
  const fontMobile = typeof s.fontSizeMobile === 'number' && s.fontSizeMobile > 0 ? s.fontSizeMobile : null;
  if (!desktop && !tablet && !mobile && !fontTablet && !fontMobile) return null;

  let css = desktop ? `#${id}{width:${desktop}%;margin-inline:auto;}` : '';
  const tabletRules: string[] = [];
  const mobileRules: string[] = [];
  if (tablet) tabletRules.push(`width:${tablet}%;`);
  if (fontTablet) tabletRules.push(`font-size:${fontTablet}px;`);
  if (fontMobile) mobileRules.push(`font-size:${fontMobile}px;`);
  if (mobile) mobileRules.push(`width:${mobile}%;`);
  if (tabletRules.length) css += `@media(max-width:1024px){#${id}{${tabletRules.join('')}}}`;
  if (mobileRules.length) css += `@media(max-width:640px){#${id}{${mobileRules.join('')}}}`;
  return css;
}
