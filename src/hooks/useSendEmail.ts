import { useEffect, useRef, useState } from 'react';
import { useToast } from '../components/Toast';
import { buzz } from '../lib/motion';

export type SendPhase = 'idle' | 'sending' | 'sent';

/** Fake "send invoice" flow (sending → sent → idle) shared by the mobile bar and the desktop toolbar. */
export function useSendEmail(email: string) {
  const { toast } = useToast();
  const [phase, setPhase] = useState<SendPhase>('idle');
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const send = () => {
    setPhase('sending');
    timers.current.push(
      window.setTimeout(() => {
        setPhase('sent');
        buzz(12);
        toast(`Invoice emailed to ${email}`);
        timers.current.push(window.setTimeout(() => setPhase('idle'), 1400));
      }, 900),
    );
  };

  return {
    phase,
    send,
    icon: phase === 'sending' ? 'progress_activity' : phase === 'sent' ? 'check' : 'send',
    label: phase === 'sending' ? 'Sending…' : phase === 'sent' ? 'Sent' : 'Send Email',
  };
}
