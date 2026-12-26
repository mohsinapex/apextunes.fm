'use client';

import React from 'react';

interface DownloadButtonProps {
  assetUrl: string;
  releaseUrl: string;
  className?: string;
  children: React.ReactNode;
}

export default function DownloadButton({
  assetUrl,
  releaseUrl,
  className,
  children
}: DownloadButtonProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.location.href = assetUrl;
  };

  return (
    <a href={assetUrl} className={className} onClick={handleClick}>
      {children}
    </a>
  );
}
