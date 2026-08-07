import React from 'react';

type LoaderProps = {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

const sizeMap = {
  sm: '1.5rem',
  md: '2.8rem',
  lg: '4rem',
};

const Loader = ({ size = 'md', className = '' }: LoaderProps) => {
  const uibSize = sizeMap[size];

  return (
    <div
      className={`flex items-center justify-center ${className}`}
      style={{ '--uib-size': uibSize } as React.CSSProperties}
    >
      <div className="dot-spinner" role="status" aria-label="Loading">
        <div className="dot-spinner__dot" />
        <div className="dot-spinner__dot" />
        <div className="dot-spinner__dot" />
        <div className="dot-spinner__dot" />
        <div className="dot-spinner__dot" />
        <div className="dot-spinner__dot" />
        <div className="dot-spinner__dot" />
        <div className="dot-spinner__dot" />
      </div>
    </div>
  );
};

export default Loader;

