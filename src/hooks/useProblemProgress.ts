// src/hooks/useProblemProgress.ts
import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { getStoredTeam } from '../services/auth';
import type { SantaAttempt } from '../types';

export const useProblemProgress = (stageId: string) => {
  const [completedProblems, setCompletedProblems] = useState<number[]>([]);
  const [attempts, setAttempts] = useState<SantaAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      const team = getStoredTeam();
      if (!team) {
        setLoading(false);
        return;
      }

      // Get all problems in this stage
      const { data: problems, error: probErr } = await supabase
        .from('santa_problem_meta')
        .select('id, index')
        .eq('stage_id', stageId);

      if (probErr || !problems?.length) {
        setLoading(false);
        return;
      }

      const problemIds = problems.map(p => p.id);
      const problemIndexMap = new Map<string, number>();
      problems.forEach(p => problemIndexMap.set(p.id, p.index));

      // Get correct attempts for these problems
      const { data: correctAttempts, error: attErr } = await supabase
        .from('santa_attempts')
        .select('*')
        .in('problem_id', problemIds)
        .eq('team_id', team.id)
        .eq('is_correct', true);

      if (!attErr && correctAttempts) {
        const completedIndices = correctAttempts
          .map(a => problemIndexMap.get(a.problem_id))
          .filter((idx): idx is number => idx !== undefined);
        setCompletedProblems(completedIndices);
      }

      // Get all attempts (for history)
      const { data: allAttempts, error: allErr } = await supabase
        .from('santa_attempts')
        .select('*')
        .in('problem_id', problemIds)
        .eq('team_id', team.id)
        .order('submitted_at', { ascending: false });

      if (!allErr && allAttempts) {
        setAttempts(allAttempts as SantaAttempt[]);
      }

      setLoading(false);
    };

    fetchProgress();
  }, [stageId]);

  return { completedProblems, attempts, loading };
};