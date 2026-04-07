import React from 'react';

export default function Skeleton({ width = '100%', height = '1rem', borderRadius = '4px', className = '' }) {
  return (
    <div 
      className={`skeleton-item ${className}`}
      style={{ 
        width, 
        height, 
        borderRadius,
        background: 'rgba(255, 255, 255, 0.05)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div className="skeleton-shimmer" />
      <style>{`
        .skeleton-item {
          background-color: var(--color-surface-alt);
        }
        .skeleton-shimmer {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.05),
            transparent
          );
          animation: shimmer 1.5s infinite;
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}

export const StatCardSkeleton = () => (
    <div className="card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
            <Skeleton width="40%" height="0.75rem" style={{ marginBottom: '0.5rem' }} />
            <Skeleton width="60%" height="1.5rem" />
        </div>
        <Skeleton width="40px" height="40px" borderRadius="50%" />
    </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
    <div className="card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
            <Skeleton width="20%" height="1.5rem" />
            <Skeleton width="70%" height="1.5rem" />
        </div>
        {[...Array(rows)].map((_, i) => (
            <div key={i} style={{ display: 'flex', gap: '1rem', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <Skeleton width="15%" />
                <Skeleton width="20%" />
                <Skeleton width="40%" />
                <Skeleton width="25%" />
            </div>
        ))}
    </div>
);
