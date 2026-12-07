import { forwardRef, ReactNode } from 'react';
import { Icon } from './Icon';

/** Shared form primitives: one control height, one radius, one focus style. */
export const control =
  'w-full min-h-11 lg:min-h-10 px-3.5 rounded-lg bg-surface text-text-primary text-[15px] outline-none transition-all placeholder:text-text-subtle hover:bg-surface-hover focus:bg-white focus:ring-2 focus:ring-focus-ring/30';

export function Field({ label, htmlFor, required, hint, error, className = '', children }: {
  label: string; htmlFor?: string; required?: boolean; hint?: string; error?: string; className?: string; children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 min-w-0 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="font-label-button text-label-button text-text-primary">
          {label}{required && <span className="text-error"> *</span>}
        </label>
        {hint && <span className="font-caption text-caption text-text-muted truncate">{hint}</span>}
      </div>
      {children}
      {error && <p role="alert" className="pop font-caption text-caption text-error flex items-center gap-1"><Icon name="warning" className="text-[14px]" />{error}</p>}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { adorn?: ReactNode; adornLeft?: ReactNode; invalid?: boolean }>(
  function Input({ adorn, adornLeft, invalid, className = '', ...rest }, ref) {
    return (
      <div className="relative flex items-center">
        {adornLeft && <span className="absolute left-3.5 text-text-subtle font-medium pointer-events-none">{adornLeft}</span>}
        <input ref={ref} aria-invalid={invalid || undefined} {...rest}
          className={`${control} ${adornLeft ? 'pl-8' : ''} ${adorn ? 'pr-12' : ''} ${invalid ? 'ring-2 ring-error/40 bg-error-container/20' : ''} ${className}`} />
        {adorn && <span className="absolute right-3.5 text-text-muted font-caption text-caption pointer-events-none flex items-center">{adorn}</span>}
      </div>
    );
  },
);

export function Select({ children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select {...rest} className={`${control} appearance-none pr-9 cursor-pointer`}>{children}</select>
      <Icon name="expand_more" className="text-[18px] text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    </div>
  );
}

/** Switch-style checkbox that is still a real input. */
export function Check({ checked, onChange, children, className = '' }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; className?: string }) {
  return (
    <label className={`flex items-start gap-3 cursor-pointer select-none ${className}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#0A0A0B] shrink-0" />
      <span className="min-w-0">{children}</span>
    </label>
  );
}
