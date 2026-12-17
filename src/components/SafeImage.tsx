import { useState } from 'react';
import { Layers } from 'lucide-react';
import { resolveBundledAsset } from '../lib/assetMap';

interface SafeImageProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  className?: string;
  eager?: boolean;
}

export function SafeImage({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  className = 'w-full h-full object-cover',
  eager = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveBundledAsset(src);

  if (!resolvedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col justify-between p-6 bg-gradient-to-br from-[#0369A1] via-[#0EA5E9] to-[#38BDF8] text-white select-none"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/15 border border-white/25 backdrop-blur-sm">
            <Layers className="w-4 h-4 text-white" aria-hidden="true" />
          </span>
          {fallbackSubtitle && (
            <span className="text-xs font-medium text-sky-50">{fallbackSubtitle}</span>
          )}
        </div>
        <div>
          <p className="font-display font-semibold text-base leading-snug text-white line-clamp-2">
            {fallbackTitle}
          </p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
