import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Alert, Snackbar } from '@mui/material';
import { getProfile } from './catalog';
import { createInitialState } from './engine';
import { readState, storageKey, writeState } from './storage';
import type { GameState, Profile } from './types';

type Severity = 'success' | 'info' | 'warning' | 'error';
interface GameContextValue {
  state: GameState;
  profile: Profile;
  update: (action: (previous: GameState) => GameState) => GameState | null;
  notify: (message: string, severity?: Severity) => void;
  reset: () => void;
  storageWarning: string | null;
  dismissStorageWarning: () => void;
}
const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const requestedProfile = new URLSearchParams(window.location.search).get('employeeId') || 'EMP-001';
  const profileId = requestedProfile === 'EMP-001' ? requestedProfile : 'EMP-001';
  const [initial] = useState(() => readState(profileId));
  const [state, setState] = useState(initial.state);
  const stateRef = useRef(state);
  const [storageWarning, setStorageWarning] = useState<string | null>(
    requestedProfile !== 'EMP-001' ? 'That demo profile is not available. Showing Alex Morgan (EMP-001).' : initial.warning || null,
  );
  const [message, setMessage] = useState<{ text: string; severity: Severity } | null>(null);
  useEffect(() => {
    const syncOtherTab = (event: StorageEvent) => {
      if (event.key !== null && event.key !== storageKey(profileId)) return;
      const saved = readState(profileId);
      stateRef.current = saved.state;
      setState(saved.state);
      if (saved.warning) setStorageWarning(saved.warning);
    };
    window.addEventListener('storage', syncOtherTab);
    return () => window.removeEventListener('storage', syncOtherTab);
  }, [profileId]);
  const notify = useCallback((text: string, severity: Severity = 'success') => setMessage({ text, severity }), []);
  const update = useCallback((action: (previous: GameState) => GameState) => {
    try {
      const next = action(stateRef.current);
      stateRef.current = next;
      setState(next);
      const saved = writeState(next);
      if (!saved.ok) setStorageWarning(saved.error || 'Browser storage is unavailable. Progress will only last for this visit.');
      return next;
    } catch (error) {
      notify(error instanceof Error ? error.message : 'That action could not be completed.', 'warning');
      return null;
    }
  }, [notify]);
  const reset = () => { update(() => createInitialState(profileId)); notify('A fresh first shift. Your demo progress has been reset.', 'info'); };

  return <GameContext.Provider value={{ state, profile: getProfile(profileId), update, notify, reset, storageWarning, dismissStorageWarning: () => setStorageWarning(null) }}>
    {children}
    <Snackbar open={Boolean(message)} autoHideDuration={4500} onClose={() => setMessage(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} className="game-snackbar">
      {message ? <Alert severity={message.severity} variant="filled" onClose={() => setMessage(null)}>{message.text}</Alert> : undefined}
    </Snackbar>
  </GameContext.Provider>;
}

export function useGame() {
  const value = useContext(GameContext);
  if (!value) throw new Error('GameProvider is missing.');
  return value;
}
