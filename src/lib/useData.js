import { useSyncExternalStore } from 'react';
import { getSnapshot, subscribe } from './storage.js';

// The whole persisted state; re-renders whenever anything is saved
export function useData() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
