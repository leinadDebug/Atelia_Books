import { Icon } from './Icon';

/** Segmented control with a sliding thumb. */
export function Seg<T extends string>({ options, value, onChange, label, size = 'md' }: {
  options: { id: T; label: string; icon?: string }[]; value: T; onChange: (v: T) => void; label: string; size?: 'sm' | 'md';
}) {
  const i = Math.max(0, options.findIndex((o) => o.id === value));
  return (
    <div role="group" aria-label={label} className="relative inline-grid bg-surface-container-low rounded-lg p-0.5 shrink-0"
      style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      <span aria-hidden className="absolute top-0.5 bottom-0.5 left-0.5 rounded-md bg-text-primary shadow-sm transition-transform duration-300 ease-[cubic-bezier(.32,.72,0,1)] motion-reduce:transition-none"
        style={{ width: `calc((100% - 4px) / ${options.length})`, transform: `translateX(${i * 100}%)` }} />
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}
          className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-4 ${size === 'sm' ? 'min-h-9 lg:min-h-8' : 'min-h-11 lg:min-h-9'} rounded-md font-label-button text-label-button whitespace-nowrap transition-colors duration-200 ${o.id === value ? 'text-white' : 'text-text-muted lg:hover:text-text-primary'}`}>
          {o.icon && <Icon name={o.icon} className="text-[16px]" />}{o.label}
        </button>
      ))}
    </div>
  );
}
