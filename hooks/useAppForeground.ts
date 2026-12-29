// hooks/useAppForeground.ts
//
// A single shared AppState listener. Register callbacks that should fire when
// the app returns to the foreground. This replaces multiple independent
// AppState.addEventListener subscriptions scattered across hooks, giving one
// place to reason about foreground behaviour and ordering.
//
// Usage:
//   useAppForeground(useCallback(() => { ... }, [deps]));
//
// The callback fires on every transition INTO the 'active' state from
// 'background' or 'inactive'. It does not fire on the initial mount.

import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

export function useAppForeground(onForeground: () => void) {
  const cbRef = useRef(onForeground);
  cbRef.current = onForeground;

  const prevState = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      const came_from_background =
        prevState.current === 'background' || prevState.current === 'inactive';
      prevState.current = next;
      if (next === 'active' && came_from_background) {
        cbRef.current();
      }
    });
    return () => sub.remove();
  }, []);
}
