import { supabase } from './supabase';
import type { SantaTeam } from '../types';

export const joinTeam = async (
  joinCode: string
): Promise<{ success: boolean; team?: SantaTeam; error?: string }> => {
  if (!joinCode || joinCode.length !== 6) {
    return { success: false, error: 'Join code must be 6 characters' };
  }

  try {
    // Fetch existing team
    const { data: existing, error: fetchErr } = await supabase
      .from('santa_teams')
      .select('*')
      .eq('join_code', joinCode.toUpperCase())
      .single();

    if (fetchErr || !existing) {
      return { success: false, error: 'Invalid join code' };
    }

    // If first login, set started_at
    let team: SantaTeam = existing;

    if (!existing.started_at) {
      const { data: updated, error: updateErr } = await supabase
        .from('santa_teams')
        .update({ started_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select()
        .single();

      if (updateErr) {
        console.error('Failed to set started_at:', updateErr);
      } else if (updated) {
        team = updated;
      }
    }

    // Store team in localStorage
    localStorage.setItem('santa_team', JSON.stringify(team));
    return { success: true, team };
  } catch (err) {
    console.error('joinTeam error:', err);
    return { success: false, error: 'Login failed' };
  }
};

export const getStoredTeam = (): SantaTeam | null => {
  const stored = localStorage.getItem('santa_team');
  return stored ? (JSON.parse(stored) as SantaTeam) : null;
};

export const clearTeamSession = (): void => {
  localStorage.removeItem('santa_team');
};