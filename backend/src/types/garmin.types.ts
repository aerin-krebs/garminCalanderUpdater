export interface GarminActivity {
  activityId: number;
  activityName: string;
  activityType: string;
  startTimeLocal: string;
  distance?: number; // meters
  duration: number; // seconds
  averageHR?: number;
  maxHR?: number;
  calories?: number;
  trainingEffect?: number;
  aerobicTrainingEffect?: number;
  anaerobicTrainingEffect?: number;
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

export interface MCPToolResult {
  content: Array<{
    type: string;
    text?: string;
  }>;
}
