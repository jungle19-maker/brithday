import React, { useState } from 'react';

interface BlurUpImageProps {
  src: string;
  blurDataUrl?: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const BlurUpImage: React.FC<BlurUpImageProps> = ({
  src,
  blurDataUrl,
  alt,
  width,
  height,
  priority = false,
  className = '',
  style,
}) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-slate-200/40"
      style={
        blurDataUrl && !loaded
          ? {
              backgroundImage: `url(${blurDataUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        onLoad={() => setLoaded(true)}
        style={style}
        className={`${className} transition-all duration-500 ${
          loaded ? 'opacity-100 blur-0 scale-100' : 'opacity-0 blur-md scale-105'
        }`}
      />
    </div>
  );
};
