import { CarFrontIcon } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

/**
 * Car photos are Unsplash URLs (optimised by next/image) or API uploads served from /api/uploads.
 * Cars without a photo get a branded placeholder instead of a broken image.
 */
export function CarImage({
  src,
  alt,
  label,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  priority = false,
  className,
}: {
  src: string | null | undefined;
  alt: string;
  label?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  if (!src) {
    return (
      <div
        className={cn(
          'relative grid size-full place-items-center overflow-hidden bg-gradient-to-br from-primary/15 via-secondary to-accent/20',
          className,
        )}
      >
        <div className="flex flex-col items-center gap-2 text-primary/70">
          <CarFrontIcon className="size-12" strokeWidth={1.25} />
          {label && <span className="text-xs font-medium tracking-wide uppercase">{label}</span>}
        </div>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!src.startsWith('https://images.unsplash.com/')}
      className={cn('object-cover', className)}
    />
  );
}
