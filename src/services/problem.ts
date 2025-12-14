import { getStoredTeam } from './auth';
import { supabase } from './supabase';

const EDGE_FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/validate-answer`;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY; // Safe to use in frontend

export const submitAnswer = async (
  problemId: string,
  answer: string,
  hintUsed: 'santa' | 'grinch' | null
): Promise<{ success: boolean; result?: any; error?: string }> => {
  const team = getStoredTeam();
  if (!team) {
    return { success: false, error: 'Team not logged in' };
  }

  try {
    // Set started_at on FIRST attempt
    if (!team.started_at) {
      const startedAt = new Date().toISOString();

      const { error: startErr } = await supabase
        .from('santa_teams')
        .update({ started_at: startedAt })
        .eq('id', team.id);

      if (!startErr) {
        // Update local team data
        const updatedTeam = { ...team, started_at: startedAt };
        localStorage.setItem('santa_team', JSON.stringify(updatedTeam));
      } else {
        console.error('Failed to set started_at:', startErr);
      }
    }

    const response = await fetch(EDGE_FN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ANON_KEY}` // Required for Supabase Edge Functions
      },
      body: JSON.stringify({
        teamId: team.id,
        problemId,
        answer,
        hintUsed
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Submission failed:', errorText);
      return { success: false, error: 'Failed to submit answer' };
    }

    const data = await response.json();
    return { success: true, result: data };
  } catch (err) {
    console.error('Network error:', err);
    return { success: false, error: 'Network error' };
  }
};