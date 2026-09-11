import type { GarminActivity, TrainingEvent } from '../types';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export class GarminService {
  async initializeMcp(): Promise<void> {
    const response = await fetch(`${BACKEND_URL}/api/garmin/init`, {
      method: 'POST',
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error('Failed to initialize Garmin MCP');
    }

    localStorage.setItem('garminAuthenticated', 'true');
  }

  async getActivities(startDate: string, endDate: string): Promise<GarminActivity[]> {
    const response = await fetch(
      `${BACKEND_URL}/api/garmin/activities?start=${startDate}&end=${endDate}`,
      { credentials: 'include' }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch activities');
    }

    const data = await response.json();
    return data.activities || [];
  }

  async getHealthMetrics() {
    const today = new Date().toISOString().split('T')[0];

    const [readiness, hrv, sleep] = await Promise.all([
      this.getTrainingReadiness(),
      this.getHrv(),
      this.getSleepData(today)
    ]);

    return {
      trainingReadiness: readiness?.trainingReadiness,
      hrv: hrv?.weeklyAvg,
      sleepScore: sleep?.sleepScore,
      restingHR: sleep?.restingHeartRate
    };
  }

  async getTrainingReadiness() {
    const response = await fetch(
      `${BACKEND_URL}/api/garmin/training-readiness`,
      { credentials: 'include' }
    );

    if (!response.ok) return null;

    const data = await response.json();
    return data.readiness;
  }

  async getHrv() {
    const response = await fetch(
      `${BACKEND_URL}/api/garmin/hrv`,
      { credentials: 'include' }
    );

    if (!response.ok) return null;

    const data = await response.json();
    return data.hrvData;
  }

  async getSleepData(date: string) {
    const response = await fetch(
      `${BACKEND_URL}/api/garmin/sleep?date=${date}`,
      { credentials: 'include' }
    );

    if (!response.ok) return null;

    const data = await response.json();
    return data.sleepData;
  }

  transformActivitiesToEvents(activities: GarminActivity[]): TrainingEvent[] {
    return activities.map(activity => ({
      date: activity.startTimeLocal.split('T')[0],
      activity: this.mapActivityType(activity.activityType),
      duration: this.formatDuration(activity.duration),
      distance: this.formatDistance(activity.distance),
      notes: this.formatNotes(activity),
      garminData: {
        activityId: activity.activityId,
        averageHR: activity.averageHR,
        maxHR: activity.maxHR,
        calories: activity.calories,
        trainingEffect: activity.trainingEffect
      }
    }));
  }

  private mapActivityType(garminType: string): string {
    const typeMap: Record<string, string> = {
      'running': 'Easy Run',
      'track_running': 'Intervals',
      'tempo_running': 'Tempo Run',
      'long_run': 'Long Run',
      'cycling': 'Cycling',
      'swimming': 'Swimming',
      'strength_training': 'Strength Training',
      'walking': 'Walking',
      'hiking': 'Hiking'
    };

    return typeMap[garminType.toLowerCase()] || garminType;
  }

  private formatDuration(seconds: number): string {
    const mins = Math.round(seconds / 60);
    if (mins >= 60) {
      const hours = Math.floor(mins / 60);
      const remainingMins = mins % 60;
      return remainingMins > 0 ? `${hours} hour ${remainingMins} min` : `${hours} hour`;
    }
    return `${mins} min`;
  }

  private formatDistance(meters?: number): string {
    if (!meters) return '';
    const miles = (meters * 0.000621371).toFixed(2);
    return `${miles} miles`;
  }

  private formatNotes(activity: GarminActivity): string {
    const parts = [];

    if (activity.averageHR) {
      parts.push(`Avg HR: ${activity.averageHR} bpm`);
    }

    if (activity.maxHR) {
      parts.push(`Max HR: ${activity.maxHR} bpm`);
    }

    if (activity.calories) {
      parts.push(`${activity.calories} cal`);
    }

    if (activity.trainingEffect) {
      parts.push(`TE: ${activity.trainingEffect}`);
    }

    return parts.join(' | ');
  }
}
