import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { formatRupiah } from '../../utils/formatters';

export function RollingNumber({
  value,
  format = 'integer',
  className = '',
  prefix = '',
  suffix = '',
}) {
  const prefersReduced = useReducedMotion();
  const numericValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [displayValue, setDisplayValue] = useState(numericValue);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(numericValue);
      return undefined;
    }

    const controls = animate(displayValue, numericValue, {
      type: 'spring',
      stiffness: 120,
      damping: 22,
      mass: 0.8,
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => controls.stop();
    // Intentionally animate from current rendered value toward each new numericValue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numericValue, prefersReduced]);

  const formatted =
    format === 'currency'
      ? formatRupiah(displayValue)
      : new Intl.NumberFormat('id-ID').format(displayValue);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
