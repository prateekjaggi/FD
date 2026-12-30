import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import type { ResponsiveImageAsset } from '../../types';

interface ResponsivePhotoProps {
  asset: ResponsiveImageAsset;
  mobileAsset?: ResponsiveImageAsset;
  priority?: boolean;
  sizes?: string;
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
  labelFallback?: string;
}

export const ResponsivePhoto: React.FC<ResponsivePhotoProps> = ({
  asset,
  mobileAsset,
  priority = false,
  sizes = '(max-width: 767px) 100vw, 50vw',
  aspectClass = '',
  className = '',
  imgClassName = '',
  labelFallback,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={asset.alt}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-[2px] bg-[var(--stone)] p-6 text-center text-[var(--ink)] ${aspectClass} ${className}`}
      >
        <MapPin className="h-5 w-5 text-[var(--teal)]" aria-hidden="true" />
        <span className="font-serif text-lg text-[var(--ink)]">
          {labelFallback || asset.alt}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[2px] bg-[var(--stone)] ${aspectClass} ${className}`}
    >
      <picture className="block h-full w-full">
        {!asset.directSrc && mobileAsset && (
          <>
            <source
              media="(max-width: 767px)"
              srcSet={`${mobileAsset.basePath}.avif`}
              type="image/avif"
            />
            <source
              media="(max-width: 767px)"
              srcSet={`${mobileAsset.basePath}.webp`}
              type="image/webp"
            />
            <source
              media="(max-width: 767px)"
              srcSet={`${mobileAsset.basePath}.jpg`}
              type="image/jpeg"
            />
          </>
        )}
        {!asset.directSrc && (
          <>
            <source
              srcSet={`${asset.basePath}.avif`}
              type="image/avif"
              sizes={sizes}
            />
            <source
              srcSet={`${asset.basePath}.webp`}
              type="image/webp"
              sizes={sizes}
            />
          </>
        )}
        <img
          src={asset.directSrc || `${asset.basePath}.jpg`}
          alt={asset.alt}
          width={asset.width}
          height={asset.height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`editorial-grade h-full w-full object-cover object-center ${imgClassName}`}
        />
      </picture>
    </div>
  );
};
