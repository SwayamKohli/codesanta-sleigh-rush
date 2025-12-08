import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';
import { getStoredTeam } from '../services/auth';
import type { SantaTeamWithStage } from '../types';

export const useTeamProgress = () => {
  const [team, setTeam] = useState<SantaTeamWithStage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch team data
  const fetchTeam = useCallback(async () => {
    setLoading(true);
    setError(null);

    const stored = getStoredTeam();
    if (!stored) {
      setError('Team not logged in');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('santa_teams')
        .select('*')
        .eq('id', stored.id)
        .single();

      if (error) throw error;

      setTeam(data as SantaTeamWithStage);
    } catch (err) {
      console.error('Failed to fetch team:', err);
      setError('Failed to load team data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Run on mount
  useEffect(() => {
    fetchTeam();
  }, [fetchTeam]);

  return { team, loading, error, refetch: fetchTeam }; 
};