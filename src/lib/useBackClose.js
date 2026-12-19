import { useEffect, useRef } from 'react';
import { pushBack } from './backStack.js';

export function useBackClose(open, onClose) {
  const latest = useRef(onClose);
  latest.current = onClose;
  useEffect(() => (open ? pushBack(() => latest.current()) : undefined), [open]);
}
