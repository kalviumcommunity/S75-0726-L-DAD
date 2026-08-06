import type { ReactNode } from 'react';

type CardProps = {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
  delayIndex?: number; // Optional delay to stagger entrance animations
  onClick?: () => void;
};

const Card = ({ title, subtitle, children, className = '', hoverable = false, delayIndex, onClick }: CardProps) => {
  const style = delayIndex !== undefined ? { animationDelay: `${delayIndex * 60}ms` } : undefined;

  return (
    <div
      style={style}
      onClick={onClick}
      className={`rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300
        dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-950/20
        animate-card-fade
        ${hoverable ? 'hover:-translate-y-1 hover:scale-[1.01] hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer' : ''}
        ${className}`}
    >
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">{title}</h3>}
          {subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;
