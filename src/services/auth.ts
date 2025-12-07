import { supabase } from './supabase';
import type { SantaTeam } from '../types/index';

export const joinTeam = async (joinCode: string): Promise<{ success: boolean; team?: SantaTeam; error?: string }> => {
  if (!joinCode || joinCode.length !== 6) {
    return { success: false, error: 'Join code must be 6 characters' };
  }

  const { data, error } = await supabase
    .from('santa_teams')
    .select('*')
    .eq('join_code', joinCode.toUpperCase())
    .single();

  if (error || !data) {
    return { success: false, error: 'Invalid join code' };
  }

  // Store team in localStorage for simplicity (you can use session if preferred)
  localStorage.setItem('santa_team', JSON.stringify(data));
  return { success: true, team: data };
};

export const getStoredTeam = (): SantaTeam | null => {
  const stored = localStorage.getItem('santa_team');
  return stored ? JSON.parse(stored) : null;
};

export const clearTeamSession = () => {
  localStorage.removeItem('santa_team');
};