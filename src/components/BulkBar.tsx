import { Icon } from './Icon';

interface Props {
  count: number;
  show: boolean;
  onClear: () => void;
  onSend: () => void;
}

export function BulkBar({ count, show, onClear, onSend }: Props) {
  return (
    <div className={`bulk ${show ? 'show' : ''}`} role="region" aria-label="Bulk actions" aria-hidden={!show}>
      <button type="button" onClick={onClear} className="tap flex items-center justify-center rounded-full" aria-label="Clear selection" tabIndex={show ? 0 : -1}>
        <Icon name="close" />
      </button>
      <span className="t-label">{count} selected</span>
      <span className="flex-1" />
      <button type="button" onClick={onSend} className="btn btn-light" tabIndex={show ? 0 : -1}>
        <Icon name="send" className="text-[20px]" />
        Send
      </button>
    </div>
  );
}
