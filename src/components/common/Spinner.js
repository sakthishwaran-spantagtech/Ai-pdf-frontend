import React from 'react';

/**
 * Flexible loading spinner / skeleton components.
 */
export function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-10 h-10 border-2',
    xl: 'w-14 h-14 border-[3px]',
  };
  return (
    <span
      className={`inline-block rounded-full border-gray-700 border-t-accent-500 animate-spin ${sizes[size]} ${className}`}
    />
  );
}

export function PageLoader({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-500">
      <Spinner size="lg" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

export function SkeletonLine({ width = 'full', height = '4' }) {
  return (
    <div
      className={`bg-dark-700 rounded animate-pulse w-${width} h-${height}`}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="card p-4 animate-pulse space-y-3">
      <SkeletonLine width="1/3" height="4" />
      <SkeletonLine width="full" height="3" />
      <SkeletonLine width="3/4" height="3" />
    </div>
  );
}

export default Spinner;
