import { useEffect } from 'react';
import { CHANNELS } from '../data/channels';

interface RemoteHotkeyOptions {
  enabled: boolean;
  transitionTo: (path: string) => boolean;
  playTick?: () => void;
}

export function useRemoteHotkeys({ enabled, transitionTo, playTick }: RemoteHotkeyOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }

      const key = e.key;
      if (key === '0') {
        e.preventDefault();
        playTick?.();
        transitionTo('/');
        return;
      }

      if (key === 'd' || key === 'D') {
        e.preventDefault();
        playTick?.();
        transitionTo('/hub');
        return;
      }

      if (/^[1-7]$/.test(key)) {
        const ch = CHANNELS[Number(key) - 1];
        if (ch) {
          e.preventDefault();
          playTick?.();
          transitionTo(`/channel/${ch.slug}`);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, playTick, transitionTo]);
}
