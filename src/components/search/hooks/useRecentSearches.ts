/**
 * useRecentSearches - Responsible for managing recent searches
 * Follows Single Responsibility Principle (SRP)
 */

import { useCallback, useEffect, useState, useRef } from 'react';

const RECENT_SEARCHES_KEY = 'recent-searches';
const MAX_RECENT_SEARCHES = 6;

export function normalizeRecent(value: unknown): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  if (Array.isArray(value))
    for (const entry of value) {
      if (typeof entry !== 'string') continue;
      const text = entry.trim();
      const key = text.toLowerCase();
      if (!text || seen.has(key)) continue;
      seen.add(key);
      result.push(text);
      if (result.length === MAX_RECENT_SEARCHES) break;
    }
  return result;
}
function readRecentSearches() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    return raw ? normalizeRecent(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

function writeRecentSearches(value: string[]) {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(value));
  } catch {
    // Ignore storage write failures.
  }
}

function clearStoredRecentSearches() {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch {
    // Ignore storage removal failures.
  }
}

export function useRecentSearches(isActive: boolean) {
  const [recent, setRecent] = useState<string[]>([]);

  const current = useRef<string[]>([]);
  useEffect(() => {
    if (!isActive) return;
    current.current = readRecentSearches();
    setRecent(current.current);
  }, [isActive]);
  const saveRecent = useCallback((value: string) => {
    if (!value.trim()) return;
    current.current = normalizeRecent([value, ...current.current]);
    setRecent(current.current);
    writeRecentSearches(current.current);
  }, []);
  const clearRecent = useCallback(() => {
    current.current = [];
    setRecent([]);
    clearStoredRecentSearches();
  }, []);
  return {
    recent,
    saveRecent,
    clearRecent,
  };
}
