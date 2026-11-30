import { highFetchPriority } from '@/lib/fetchPriority';
import responsiveImages from '@/config/responsiveImages.json';

/**
 * A photo in the width the screen needs, AVIF first (the standard since 2026-11-30, SEO audit #345, owner-approved).
 *
 * `scripts/images/make_responsive.py` writes <name>-w480/-w800/-w1200 in AVIF (quality 60) and WebP (quality 80)
 * next to each photo and lists the widths in `responsiveImages.json`; the browser picks the smallest that covers the
 * displayed width times the screen's pixel ratio. A phone downloaded the 1400 px WebP before (about 82 KB for a recap
 * photo); now an 800 px AVIF (about 27 KB). The original stays as the largest choice and the fallback.
 *
 * `sizes` says how wide the photo is drawn: default, an article column (full width minus the page's padding on a
 * phone, at most 704 px). Pass another when the photo sits in a narrower box.
 *
 * `priority` for a photo on the first screen (no lazy loading, fetched early); every other photo loads when the
 * reader nears it.
 */
export const ARTICLE_SIZES = '(min-width: 768px) 704px, calc(100vw - 32px)';

const manifest = responsiveImages as Record<string, number[]>;

/** The fixed widths, in both formats; the manifest's last width may be the photo's own, which exists in AVIF only. */
export const STANDARD_WIDTHS = [480, 800, 1200];

/**
 * The `srcset` for one format, or undefined when the photo has no smaller versions. AVIF has every width in the
 * manifest, the full size included; WebP has the standard widths, and the original as its largest choice when it is
 * itself a WebP (`fullWidth`, the photo's width).
 */
export function photoSrcSet(src: string, format: 'avif' | 'webp', fullWidth?: number): string | undefined {
  const widths = manifest[src];
  if (!widths?.length) return undefined;
  const stem = src.replace(/\.[a-z]+$/i, '');
  const own = format === 'avif' ? widths : widths.filter(w => STANDARD_WIDTHS.includes(w));
  const parts = own.map(w => `${stem}-w${w}.${format} ${w}w`);
  if (format === 'webp' && fullWidth && src.toLowerCase().endsWith('.webp')) parts.push(`${src} ${fullWidth}w`);
  return parts.join(', ');
}

export function hasResponsiveVersions(src: string): boolean {
  return Boolean(manifest[src]?.length);
}

interface Props extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height'> {
  src: string;
  width: number;
  height: number;
  alt: string;
  sizes?: string;
  priority?: boolean;
}

export function ResponsivePhoto({ src, width, height, alt, sizes = ARTICLE_SIZES, priority = false, ...img }: Props) {
  const avif = photoSrcSet(src, 'avif', width);
  const webp = photoSrcSet(src, 'webp', width);
  const loading = priority ? highFetchPriority(true) : { loading: 'lazy' as const };
  return (
    <picture>
      {avif && <source type="image/avif" srcSet={avif} sizes={sizes} />}
      {webp && <source type="image/webp" srcSet={webp} sizes={sizes} />}
      <img src={src} width={width} height={height} alt={alt} decoding="async" {...loading} {...img} />
    </picture>
  );
}
