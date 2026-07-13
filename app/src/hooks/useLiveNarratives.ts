import { useCallback, useEffect, useState } from "react";
import type { NarrativeItem } from "../data/mockData";
import type { OfficeProfile } from "../types/profile";

interface State {
  narratives: NarrativeItem[] | null;
  loading: boolean;
  error: string | null;
}

// Shared live fetch used by War Desk and the Morning Brief dashboard — real
// Google News results classified by Gemini, so both surfaces agree on the
// same live picture instead of drifting into separate fabricated numbers.
const SWR_KEY = "rajniti_narratives_cache";

function readSwrCache(): NarrativeItem[] | null {
  try {
    const raw = localStorage.getItem(SWR_KEY);
    if (!raw) return null;
    const { at, narratives } = JSON.parse(raw);
    // Show cached results up to 1 hour old instantly; a background refresh
    // replaces them the moment fresh data arrives.
    if (Date.now() - at > 60 * 60 * 1000) return null;
    return narratives;
  } catch {
    return null;
  }
}

export function useLiveNarratives(profile: OfficeProfile | null) {
  const [state, setState] = useState<State>(() => {
    const cached = readSwrCache();
    return { narratives: cached, loading: false, error: null };
  });

  const fetchLive = useCallback(async () => {
    // Only show the loading state when we have nothing to display yet —
    // if cached results are on screen, refresh silently behind them.
    setState((s) => ({ ...s, loading: s.narratives === null, error: null }));
    try {
      const params = new URLSearchParams();
      if (profile?.constituency) params.set("constituency", profile.constituency);
      if (profile?.state) params.set("state", profile.state);
      if (profile?.party) params.set("party", profile.party);
      const res = await fetch(`/api/narratives?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Live feed failed");
      const narratives = data.narratives ?? [];
      try {
        localStorage.setItem(SWR_KEY, JSON.stringify({ at: Date.now(), narratives }));
      } catch {
        // storage unavailable — fresh data still renders, just won't persist
      }
      setState({ narratives, loading: false, error: null });
    } catch (e) {
      // Keep showing cached results on fetch failure rather than blanking the UI
      setState((s) => ({
        narratives: s.narratives ?? [],
        loading: false,
        error: e instanceof Error ? e.message : "Could not reach the live feed.",
      }));
    }
  }, [profile?.constituency, profile?.state, profile?.party]);

  useEffect(() => {
    fetchLive();
  }, [fetchLive]);

  return { ...state, refetch: fetchLive };
}
