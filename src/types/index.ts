export interface TrainingEvent {
  date: string;
  activity: string;
  duration?: string;
  distance?: string;
  notes?: string;
  garminData?: {
    activityId?: number;
    averageHR?: number;
    maxHR?: number;
    calories?: number;
    trainingEffect?: number;
  };
}

export interface GarminActivity {
  activityId: number;
  activityName: string;
  activityType: string;
  startTimeLocal: string;
  distance?: number;
  duration: number;
  averageHR?: number;
  maxHR?: number;
  calories?: number;
  trainingEffect?: number;
}

export interface GarminHealthMetrics {
  hrv?: number;
  restingHR?: number;
  sleepScore?: number;
  bodyBattery?: number;
  trainingReadiness?: number;
  vo2Max?: number;
  trainingLoad?: {
    ctl: number;
    atl: number;
    tsb: number;
  };
}

export interface TargetEvent {
  name: string;
  date: string;
  type: string;
  distance?: string;
}

export interface UpdatedSchedule {
  events: TrainingEvent[];
}

export interface AuthState {
  claudeApiKey: string | null;
  googleAccessToken: string | null;
  isGarminAuthenticated: boolean;
  isClaudeAuthenticated: boolean;
  isGoogleAuthenticated: boolean;
}
