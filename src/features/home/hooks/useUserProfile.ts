import { useState, useEffect, useCallback } from "react";
import { Storage } from "../../../core/storage/storage";
import { OnboardingSettings } from "../../../core/database/types";

/**
 * Hook for fetching the user profile from storage.
 */
export function useUserProfile() {
  const [profile, setProfile] = useState<OnboardingSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await Storage.getOnboardingSettings();
      setProfile(data);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return { profile, loading, error, refresh: fetchProfile };
}

/**
 * Hook for updating the user profile in storage.
 */
export function useUpdateProfile() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const updateProfile = useCallback(async (updates: Partial<OnboardingSettings>) => {
    try {
      setSaving(true);
      setError(null);
      await Storage.saveOnboardingSettings(updates);
    } catch (e) {
      setError(e as Error);
    } finally {
      setSaving(false);
    }
  }, []);

  return { updateProfile, saving, error };
}
