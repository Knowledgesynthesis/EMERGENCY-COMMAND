import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 select-none',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        outline: 'border bg-card hover:bg-accent',
        ghost: 'hover:bg-accent',
        critical: 'bg-red-600 text-white hover:bg-red-500',
        stable: 'bg-emerald-600 text-white hover:bg-emerald-500',
        soft: 'bg-secondary hover:bg-accent',
      },
      size: { default: 'h-10 px-4', sm: 'h-8 px-3 text-xs', lg: 'h-12 px-6 text-base', icon: 'h-10 w-10' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => (
  <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
));
Button.displayName = 'Button';

export function Panel({ className, title, subtitle, children, right }: {
  className?: string; title?: React.ReactNode; subtitle?: React.ReactNode; right?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <section className={cn('panel', className)}>
      {(title || right) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {title && <h3 className="font-semibold leading-tight">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

const toneMap = {
  red: 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300',
  amber: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  green: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  blue: 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  violet: 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  gray: 'border-border bg-muted text-muted-foreground',
} as const;
export type Tone = keyof typeof toneMap;
export const toneClass = (t: Tone) => toneMap[t];

export function Chip({ tone = 'gray', className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return <span className={cn('chip', toneMap[tone], className)}>{children}</span>;
}

export function Callout({ tone = 'blue', title, children, className }: {
  tone?: Tone; title?: React.ReactNode; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn('rounded-lg border p-3 text-sm', toneMap[tone], className)}>
      {title && <div className="mb-1 font-semibold">{title}</div>}
      <div className="text-foreground/90">{children}</div>
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, unit, format }: {
  label: React.ReactNode; value: number; min: number; max: number; step?: number;
  onChange: (v: number) => void; unit?: string; format?: (v: number) => string;
}) {
  const id = React.useId();
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <label htmlFor={id} className="text-muted-foreground">{label}</label>
        <span className="kbd-num font-semibold">{format ? format(value) : value}{unit ? ` ${unit}` : ''}</span>
      </div>
      <input id={id} type="range" className="w-full" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

export function Segmented<T extends string>({ options, value, onChange, className, size = 'default' }: {
  options: { value: T; label: React.ReactNode }[]; value: T; onChange: (v: T) => void; className?: string; size?: 'default' | 'sm';
}) {
  return (
    <div role="radiogroup" className={cn('inline-flex flex-wrap gap-1 rounded-lg border bg-muted p-1', className)}>
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={cn('rounded-md px-3 font-medium transition-colors', size === 'sm' ? 'py-1 text-xs' : 'py-1.5 text-sm',
            value === o.value ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode }) {
  return (
    <button role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className={cn('flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors',
        checked ? 'border-primary/60 bg-primary/10' : 'hover:bg-accent')}>
      <span>{label}</span>
      <span className={cn('relative h-5 w-9 shrink-0 rounded-full transition-colors', checked ? 'bg-primary' : 'bg-muted-foreground/30')}>
        <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all', checked ? 'left-4' : 'left-0.5')} />
      </span>
    </button>
  );
}

export function Stat({ label, value, unit, tone }: { label: string; value: React.ReactNode; unit?: string; tone?: Tone }) {
  return (
    <div className={cn('rounded-lg border p-2.5', tone ? toneMap[tone] : 'bg-muted/40')}>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="kbd-num text-xl font-bold leading-tight text-foreground">
        {value}{unit && <span className="ml-1 text-xs font-medium text-muted-foreground">{unit}</span>}
      </div>
    </div>
  );
}
