import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { emptyProfile, type OfficeProfile } from "../types/profile";

const STORAGE_KEY = "rajniti_profile";

function loadProfile(): OfficeProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as OfficeProfile;
  } catch {
    return null;
  }
}

interface ProfileContextValue {
  profile: OfficeProfile | null;
  isComplete: boolean;
  saveProfile: (profile: OfficeProfile) => void;
  clearProfile: () => void;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<OfficeProfile | null>(() => loadProfile());

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setProfile(loadProfile());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const saveProfile = (next: OfficeProfile) => {
    const now = new Date().toISOString();
    const withTimestamps: OfficeProfile = {
      ...next,
      createdAt: next.createdAt || now,
      updatedAt: now,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(withTimestamps));
    setProfile(withTimestamps);
  };

  const clearProfile = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(null);
  };

  const isComplete = Boolean(
    profile && profile.fullName && profile.position && profile.constituency && profile.state
  );

  return (
    <ProfileContext.Provider value={{ profile, isComplete, saveProfile, clearProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used within ProfileProvider");
  return ctx;
}

export { emptyProfile };
export type { OfficeProfile };
