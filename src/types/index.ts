export interface SantaTeam {
  is_finished: boolean;
  id: string;
  join_code: string;
  name?: string | null;
  created_at: string;
  started_at: string | null;
}

export interface SantaAppConfig {
  is_maintenance: boolean;
  is_event_over: boolean;
}

export interface SantaTeamWithStage extends SantaTeam {
  solved_bonus: any;
  unlocked_bonus: SantaTeamWithStage | null;
  current_stage: string;
  is_finished: boolean;
}

export interface SantaProblemSubmissionResult {
  correct: boolean;
  nextUnlocked: string | null;
  timePenalty: number;
}

export interface SantaProblemMeta {
  id: string;
  stage_id: string;
  index: number;
  title: string;
  narrative: string;
  input_data: string | null;
  answer_format: 'text' | 'multiple_choice';
  choices: string[] | null;
  max_points: number;
}

export interface SantaAttempt {
  id: string;
  team_id: string;
  problem_id: string;
  submitted_answer: string;
  is_correct: boolean;
  hint_used: 'santa' | 'grinch' | null;
  submitted_at: string;
  time_penalty_seconds: number;
}