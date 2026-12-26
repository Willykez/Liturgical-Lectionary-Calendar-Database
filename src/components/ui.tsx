import React from 'react';
import { Search } from 'lucide-react';
import { COLOR_META } from '../lib/liturgy';
import type { LiturgicalColorKey } from '../types/lectionary';

/* Shared container width & editorial spacing */
export const PageContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`max-w-[1280px] mx-auto px-5 sm:px-8 py-8 sm:py-10 ${className}`}>
    {children}
  </div>
);

/* Unified page masthead header used across all views */
interface PageHeaderProps {
  kicker?: React.ReactNode;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  kicker,
  title,
  description,
  actions,
  className = '',
}) => (
  <header
    className={`flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-hairline ${className}`}
  >
    <div className="min-w-0">
      {kicker && (
        <div className="text-xs font-medium tracking-wide text-ink-muted tabular-nums">
          {kicker}
        </div>
      )}
      <h1 className="mt-1.5 font-serif text-3xl sm:text-[2.5rem] font-semibold leading-[1.1] tracking-tight text-ink text-balance">
        {title}
      </h1>
      {description && (
        <p className="mt-2 text-sm sm:text-[15px] text-ink-tertiary max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </header>
);

/* Quiet editorial eyebrow label (consistent size & tracking everywhere) */
export const SectionLabel: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted ${className}`}
  >
    {children}
  </div>
);

/* Consistent liturgical color swatch square */
interface LiturgicalSwatchProps {
  color: LiturgicalColorKey | string;
  size?: 'sm' | 'md' | 'lg';
  title?: string;
  className?: string;
}

const SWATCH_SIZE: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-2.5 h-2.5 rounded-[2px]',
  md: 'w-3 h-3 rounded-[2px]',
  lg: 'w-4 h-4 rounded-[3px]',
};

export const LiturgicalSwatch: React.FC<LiturgicalSwatchProps> = ({
  color,
  size = 'sm',
  title,
  className = '',
}) => {
  const meta = COLOR_META[color as LiturgicalColorKey] || COLOR_META.kijani;
  return (
    <span
      aria-hidden={title ? undefined : true}
      title={title}
      className={`inline-block shrink-0 border border-black/15 ${SWATCH_SIZE[size]} ${className}`}
      style={{ backgroundColor: meta.hex }}
    />
  );
};

/* Unified single-elevation archival card surface */
export const Surface: React.FC<{
  children: React.ReactNode;
  tone?: 'white' | 'muted' | 'subtle';
  className?: string;
}> = ({ children, tone = 'white', className = '' }) => {
  const toneClass =
    tone === 'muted'
      ? 'bg-surface-muted'
      : tone === 'subtle'
        ? 'bg-surface-subtle'
        : 'bg-surface';
  return (
    <div className={`${toneClass} border border-hairline rounded-lg ${className}`}>
      {children}
    </div>
  );
};

/* Shared focus ring token */
export const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1 focus-visible:ring-offset-canvas';

/* Unified button system (primary, secondary, ghost, icon) */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'icon';
  size?: 'sm' | 'md';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) => {
  const base =
    `inline-flex items-center justify-center gap-1.5 font-medium transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed ${FOCUS_RING}`;

  const sizes = {
    sm: variant === 'icon' ? 'w-8 h-8 rounded-md' : 'h-8 px-3 text-xs rounded-md',
    md: variant === 'icon' ? 'w-9 h-9 rounded-md' : 'h-9 px-4 text-xs rounded-md',
  };

  const variants = {
    primary: 'bg-ink text-canvas hover:bg-[#332E2A]',
    secondary: 'bg-surface text-ink border border-hairline hover:bg-surface-muted',
    ghost: 'text-ink-secondary hover:text-ink hover:bg-surface-muted',
    icon: 'bg-surface text-ink border border-hairline hover:bg-surface-muted',
  };

  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    />
  );
};

/* Unified segmented button control with nested radius math (8px outer - 4px pad = 4px inner) */
export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  tone?: 'muted' | 'active';
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  tone = 'muted',
  className = '',
}: SegmentedControlProps<T>) {
  const trackBg = tone === 'active' ? 'bg-surface-active' : 'bg-surface-muted';
  const btnSize = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-xs';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-0.5 p-1 ${trackBg} border border-hairline rounded-lg ${className}`}
    >
      {options.map((opt) => {
        const isActive = opt.id === value;
        return (
          <button
            key={opt.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(opt.id)}
            className={`${btnSize} font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 ${FOCUS_RING} ${
              isActive
                ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(28,25,23,0.06)]'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* Unified search input */
interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  wrapperClassName?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  wrapperClassName = '',
  className = '',
  ...props
}) => (
  <div className={`relative ${wrapperClassName}`}>
    <Search
      aria-hidden="true"
      className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
    />
    <input
      type="search"
      className={`w-full h-10 pl-9 pr-3 text-sm bg-surface border border-hairline rounded-md text-ink placeholder:text-ink-placeholder ${FOCUS_RING} ${className}`}
      {...props}
    />
  </div>
);

/* Unified native select field */
export const SelectField: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <select
    className={`h-10 px-3 text-sm bg-surface border border-hairline rounded-md text-ink disabled:opacity-45 disabled:cursor-not-allowed ${FOCUS_RING} ${className}`}
    {...props}
  >
    {children}
  </select>
);

/* Unified empty state panel */
export const EmptyState: React.FC<{
  title: string;
  description?: string;
  className?: string;
}> = ({ title, description, className = '' }) => (
  <Surface className={`p-10 text-center ${className}`}>
    <p className="font-serif text-xl text-ink">{title}</p>
    {description && (
      <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
        {description}
      </p>
    )}
  </Surface>
);

/* Shared table utility strings */
export const TABLE_HEAD_ROW_CLASS =
  'border-b border-hairline bg-surface-subtle text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted';
export const TABLE_BODY_CLASS = 'divide-y divide-hairline-soft text-sm';
