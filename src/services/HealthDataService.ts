import AsyncStorage from '@react-native-async-storage/async-storage';

export interface HealthData {
  heartRate: number;
  steps: number;
  sleepHours: number;
  activeMinutes: number;
  calories: number;
  timestamp: Date;
}

export interface DailyHealthSummary {
  date: string;
  averageHeartRate: number;
  totalSteps: number;
  sleepHours: number;
  activeMinutes: number;
  caloriesBurned: number;
  stressLevel: number; // 1-10
  moodScore: number; // 1-10
}

class HealthDataServiceClass {
  private healthData: HealthData[] = [];

  async initialize(): Promise<void> {
    await this.load();
  }

  private generateMockData(): HealthData {
    const now = new Date();
    return {
      heartRate: 68 + Math.round(Math.random() * 20),
      steps: 4000 + Math.round(Math.random() * 6000),
      sleepHours: 6 + Math.random() * 3,
      activeMinutes: 20 + Math.round(Math.random() * 60),
      calories: 1800 + Math.round(Math.random() * 600),
      timestamp: now,
    };
  }

  async collectCurrentData(): Promise<HealthData> {
    const data = this.generateMockData();
    this.healthData.push(data);
    await this.save();
    return data;
  }

  async getDailySummary(date: Date): Promise<DailyHealthSummary> {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

    const data = this.healthData.filter(d => d.timestamp >= start && d.timestamp < end);
    const dateStr = start.toISOString().split('T')[0];

    if (data.length === 0) {
      return {
        date: dateStr,
        averageHeartRate: 0,
        totalSteps: 0,
        sleepHours: 0,
        activeMinutes: 0,
        caloriesBurned: 0,
        stressLevel: 5,
        moodScore: 5,
      };
    }

    const avgHR = data.reduce((s, d) => s + d.heartRate, 0) / data.length;
    const totalSteps = Math.max(...data.map(d => d.steps));
    const sleepHours = Math.max(...data.map(d => d.sleepHours));
    const activeMinutes = data.reduce((s, d) => s + d.activeMinutes, 0);
    const caloriesBurned = data.reduce((s, d) => s + d.calories, 0);

    const stressLevel = this.calculateStressLevel(avgHR, sleepHours, activeMinutes);
    const moodScore = this.calculateMoodScore(sleepHours, activeMinutes, totalSteps);

    return {
      date: dateStr,
      averageHeartRate: Math.round(avgHR),
      totalSteps,
      sleepHours,
      activeMinutes,
      caloriesBurned,
      stressLevel,
      moodScore,
    };
  }

  async getWeeklyTrends(): Promise<DailyHealthSummary[]> {
    const out: DailyHealthSummary[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const day = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      // Ensure at least one sample exists per day for charts
      if (!this.healthData.some(d => d.timestamp.toDateString() === day.toDateString())) {
        this.healthData.push(this.generateMockData());
      }
      out.push(await this.getDailySummary(day));
    }
    await this.save();
    return out;
  }

  private calculateStressLevel(heartRate: number, sleepHours: number, activeMinutes: number): number {
    let s = 5;
    if (heartRate > 85) s += 2; else if (heartRate < 60) s -= 1;
    if (sleepHours < 6) s += 2; else if (sleepHours > 8) s -= 1;
    if (activeMinutes < 30) s += 1; else if (activeMinutes > 60) s -= 1;
    return Math.max(1, Math.min(10, s));
  }

  private calculateMoodScore(sleepHours: number, activeMinutes: number, steps: number): number {
    let m = 5;
    if (sleepHours >= 7 && sleepHours <= 9) m += 2; else if (sleepHours < 6) m -= 2;
    if (activeMinutes >= 30) m += 1;
    if (steps >= 8000) m += 1;
    return Math.max(1, Math.min(10, m));
  }

  private async load(): Promise<void> {
    const stored = await AsyncStorage.getItem('healthData');
    if (stored) {
      const arr = JSON.parse(stored) as any[];
      this.healthData = arr.map(x => ({ ...x, timestamp: new Date(x.timestamp) }));
    }
  }

  private async save(): Promise<void> {
    await AsyncStorage.setItem('healthData', JSON.stringify(this.healthData));
  }

  getAllHealthData(): HealthData[] { return this.healthData; }
}

export const HealthDataService = new HealthDataServiceClass();
