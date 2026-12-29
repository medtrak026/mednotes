// The floating reading timer. It owns its own state, so a tick redraws only the badge, not the note.
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { FloatingTimer } from '@/components/FloatingTimer';
import { useFloatingTimerPrefs } from '@/hooks/useFloatingTimerPrefs';
import { addReadingSeconds, markActiveDay } from '@/lib/activity';

export function ReaderTimer() {
  const { prefs } = useFloatingTimerPrefs();
  const [elapsed, setElapsed] = useState(0);

  // Counts only while the note is on screen and the app is open.
  useFocusEffect(
    useCallback(() => {
      let unsaved = 0;
      const save = () => { addReadingSeconds(unsaved); unsaved = 0; };
      markActiveDay();
      const tick = setInterval(() => {
        if (AppState.currentState !== 'active') return save();
        setElapsed((s) => s + 1);
        if (++unsaved >= 10) save();
      }, 1000);
      return () => { clearInterval(tick); save(); };
    }, []),
  );

  return <FloatingTimer elapsedSec={elapsed} prefs={prefs} />;
}
