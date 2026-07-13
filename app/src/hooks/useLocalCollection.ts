import { useEffect, useState } from "react";

// Generic localStorage-backed collection. Seeds from the given demo data on
// first run, then every mutation persists — actions taken in the app (resolve
// a complaint, escalate a promise) actually stick across reloads instead of
// resetting to the same static script every time.
export function useLocalCollection<T>(key: string, seed: T[]) {
  const [items, setItems] = useState<T[]>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw) as T[];
    } catch {
      // fall through to seed
    }
    return seed;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      // storage full or unavailable — nothing we can do here
    }
  }, [key, items]);

  const reset = () => {
    localStorage.removeItem(key);
    setItems(seed);
  };

  return { items, setItems, reset };
}
