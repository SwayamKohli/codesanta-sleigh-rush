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