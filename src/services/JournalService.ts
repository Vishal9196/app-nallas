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
    try {
      const now = new Date();
      const newEntry: JournalEntry = {
        ...entry,
        id: Date.now().toString(),
        timestamp: now,
        date: entry.date || now.toISOString().split('T')[0], // Ensure date is set
      };
      this.journalEntries.push(newEntry);
      await this.save();
      return newEntry;
    } catch (error) {
      console.error('Failed to create journal entry:', error);
      throw error;
    }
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
    try {
      const stored = await AsyncStorage.getItem('journalEntries');
      if (stored) {
        const arr = JSON.parse(stored) as any[];
        this.journalEntries = arr.map(x => ({
          ...x,
          timestamp: x.timestamp ? new Date(x.timestamp) : new Date(),
        }));
      }
    } catch (error) {
      console.error('Failed to load journal entries:', error);
      this.journalEntries = [];
    }
  }

  private async save(): Promise<void> {
    try {
      // Convert Date objects to ISO strings for storage
      const entriesToSave = this.journalEntries.map(entry => ({
        ...entry,
        timestamp: entry.timestamp instanceof Date ? entry.timestamp.toISOString() : entry.timestamp,
      }));
      await AsyncStorage.setItem('journalEntries', JSON.stringify(entriesToSave));
    } catch (error) {
      console.error('Failed to save journal entries:', error);
      throw error;
    }
  }

  getAllJournalEntries(): JournalEntry[] { return this.journalEntries; }
}

export const JournalService = new JournalServiceClass();
