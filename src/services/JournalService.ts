import AsyncStorage from '@react-native-async-storage/async-storage';

export interface JournalEntry {
  id: string;
  date: string;
  timestamp: Date;
  mood: number;
  energy: number;
  stress: number;
  sleepQuality: number;
  anxiety: number;
  depression: number;
  gratitude: string;
  challenges: string;
  achievements: string;
  thoughts: string;
  activities: string[];
  socialInteraction: number;
  physicalSymptoms: string[];
  emotionalTriggers: string[];
  copingStrategies: string[];
  goals: string;
  reflection: string;
}

class JournalServiceClass {
  private journalEntries: JournalEntry[] = [];

  async initialize(): Promise<void> {
    await this.load();
  }

  async createJournalEntry(entry: Omit<JournalEntry, 'id' | 'timestamp'>): Promise<JournalEntry> {
    const newEntry: JournalEntry = { ...entry, id: Date.now().toString(), timestamp: new Date() };
    this.journalEntries.push(newEntry);
    await this.save();
    return newEntry;
  }

  async listJournalEntries(limit?: number): Promise<JournalEntry[]> {
    const sorted = [...this.journalEntries].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    return limit ? sorted.slice(0, limit) : sorted;
  }

  async getJournalEntriesSince(days: number): Promise<JournalEntry[]> {
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    return this.journalEntries.filter(e => e.timestamp >= cutoff);
  }

  async load(): Promise<void> {
    const stored = await AsyncStorage.getItem('journalEntries');
    if (stored) {
      const arr = JSON.parse(stored) as any[];
      this.journalEntries = arr.map(x => ({ ...x, timestamp: new Date(x.timestamp) }));
    }
  }

  private async save(): Promise<void> {
    await AsyncStorage.setItem('journalEntries', JSON.stringify(this.journalEntries));
  }

  getAllJournalEntries(): JournalEntry[] { return this.journalEntries; }
}

export const JournalService = new JournalServiceClass();
