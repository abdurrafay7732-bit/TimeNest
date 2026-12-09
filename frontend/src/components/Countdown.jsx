import { useEffect, useRef, useState } from 'react';

/**
 * Live countdown. `serverTime` lets us follow the server clock instead of the
 * visitor's clock, so changing the computer time cannot fake an early unlock.
 */
export default function Countdown({ target, serverTime, onDone, compact = false }) {
  const offset = useRef(serverTime ? new Date(serverTime).getTime() - Date.now() : 0);
  const calc = () => Math.max(0, new Date(target).getTime() - (Date.now() + offset.current));
  const [left, setLeft] = useState(calc);
  const done = useRef(false);

  useEffect(() => {
    done.current = false;
    setLeft(calc());
    const t = setInterval(() => {
      const l = calc();
      setLeft(l);
      if (l === 0 && !done.current) { done.current = true; onDone && onDone(); }
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const s = Math.floor(left / 1000);
  const parts = [['d', Math.floor(s / 86400)], ['h', Math.floor((s % 86400) / 3600)], ['m', Math.floor((s % 3600) / 60)], ['s', s % 60]];

  if (compact) {
    const shown = parts.filter(([, v], i) => v > 0 || i >= 2).slice(0, 3);
    return <span className="countdown-compact">{left === 0 ? 'Opening now' : shown.map(([u, v]) => `${v}${u}`).join(' ')}</span>;
  }
  return (
    <div className="countdown" role="timer" aria-live="off">
      {parts.map(([u, v]) => (
        <div key={u} className="cd-cell"><span className="cd-num">{String(v).padStart(2, '0')}</span><span className="cd-unit">{{ d: 'days', h: 'hours', m: 'min', s: 'sec' }[u]}</span></div>
      ))}
    </div>
  );
}
