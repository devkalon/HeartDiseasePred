'use client';

import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

export function useCloudSettings<T extends Record<string, boolean>>(
  role: string, legacyKey: string, setValues: Dispatch<SetStateAction<T>>,
) {
  const url = '/api/preferences?role=' + role;
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [legacy, setLegacy] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(url, { cache: 'no-store' }).then(async res => {
      if (!res.ok) throw new Error();
      const { settings } = await res.json();
      if (!active) return;
      if (settings) setValues(old => ({ ...old, ...settings }));
      setReady(true);
      try { setLegacy(!!localStorage.getItem(legacyKey)); } catch {}
    }).catch(() => {
      if (active) setError('Cloud settings could not be loaded. Refresh before saving.');
    });
    return () => { active = false; };
  }, [url, legacyKey, setValues]);

  function review() {
    try {
      const values = JSON.parse(localStorage.getItem(legacyKey) || 'null');
      if (!values || typeof values !== 'object') throw new Error();
      setValues(old => {
        const entries = Object.entries(values).filter(([key, value]) =>
          Object.hasOwn(old, key) && typeof value === 'boolean');
        return { ...old, ...Object.fromEntries(entries) };
      });
      setReviewing(true);
    } catch { setError('Could not load older settings from this browser.'); }
  }

  async function save(settings: T) {
    setError('');
    try {
      const res = await fetch(url, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (!res.ok || !(await res.json()).saved) throw new Error();
      if (reviewing) {
        try { localStorage.removeItem(legacyKey); } catch {}
        setLegacy(false);
        setReviewing(false);
      }
      return true;
    } catch {
      setError('Settings were not confirmed in the cloud. Please retry.');
      return false;
    }
  }
  return { ready, error, legacy, reviewing, review, save };
}
