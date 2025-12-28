export interface TrainingEvent {
  date: string;
  activity: string;
  duration?: string;
  distance?: string;
  notes?: string;
}

export interface TargetEvent {
  name: string;
  date: string;
  type: string;
  distance?: string;
}

export interface WeekFeedback {
  weekStart: string;
  weekEnd: string;
  feedback: string;
  performance?: string;
  injuries?: string;
}

export interface UpdatedSchedule {
  events: TrainingEvent[];
}

export interface AuthState {
  claudeApiKey: string | null;
  googleAccessToken: string | null;
  isClaudeAuthenticated: boolean;
  isGoogleAuthenticated: boolean;
}
