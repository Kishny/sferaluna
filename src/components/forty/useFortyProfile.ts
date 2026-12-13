// src/components/forty/useFortyProfile.ts

"use client";

import { useCallback, useEffect, useState } from "react";

import type { FortyProfile } from "./ProfileForm";

export function useFortyProfile() {
  const [profile, setProfile] = useState<FortyProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/40plus/profile", { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.profile) throw new Error(data?.error || "Votre profil 40+ n’a pas pu être chargé.");
      setProfile(data.profile);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { profile, setProfile, error, reload: load };
}
