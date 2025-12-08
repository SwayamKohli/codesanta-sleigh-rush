export interface SantaTeam {
  id: string;
  join_code: string;
  name?: string | null;
  created_at: string;
}

export interface SantaAppConfig {
  is_maintenance: boolean;
  is_event_over: boolean;
}

export interface SantaTeamWithStage extends SantaTeam {
  current_stage: string;
}

export interface SantaProblemSubmissionResult {
  correct: boolean;
  nextUnlocked: string | null;
  timePenalty: number;
}

export interface SantaProblem {
  stage_id: string;
  index: number;
  title: string;
  narrative: string;
  input_data: string;
  answer_format: 'text' | 'multiple_choice';
  choices: string[] | null;
  max_points: number;
}