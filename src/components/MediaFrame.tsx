import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackLabel?: string;
}

export function MediaFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackLabel,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-6 w-6 stroke-[1.5]" aria-hidden="true" />
        <span className="px-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
          {fallbackLabel ?? alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-slate-100 dark:bg-slate-800 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
