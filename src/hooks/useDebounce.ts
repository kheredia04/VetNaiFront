import { useEffect, useState } from 'react';

/**
 * Returns the given value after `delay` ms of inactivity. Useful for
 * client-side search inputs that should not re-render on every keystroke.
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}