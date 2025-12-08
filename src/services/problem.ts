import { getStoredTeam } from './auth';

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