import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { getStoredTeam } from '../services/auth';
import type { SantaTeamWithStage } from '../types';

export const useTeamProgress = () => {
  const [team, setTeam] = useState<SantaTeamWithStage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTeam = async () => {
      const stored = getStoredTeam();
      if (!stored) {
        setError('Team not logged in');
        setLoading(false);
        return;
      }

      try {
        // Fetch full team data including current_stage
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
    };

    fetchTeam();
  }, []);

  return { team, loading, error };
};