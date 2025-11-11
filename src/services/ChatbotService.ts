import AsyncStorage from '@react-native-async-storage/async-storage';
import { HealthDataService, DailyHealthSummary } from './HealthDataService';
import { JournalService, JournalEntry } from './JournalService';
import { MLService, MLInsight, PersonalizedRecommendation } from './MLService';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  type: 'text' | 'suggestion' | 'question' | 'insight';
  metadata?: {
    healthData?: DailyHealthSummary;
    journalEntry?: JournalEntry;
    insight?: MLInsight;
    recommendation?: PersonalizedRecommendation;
  };
}

export interface ChatbotPersonality {
  name: string;
  tone: 'supportive' | 'professional' | 'friendly' | 'clinical';
  expertise: string[];
  communicationStyle: 'conversational' | 'direct' | 'empathetic';
}

class ChatbotServiceClass {
  private openai: any | null = null;
  private chatHistory: ChatMessage[] = [];
  private personality: ChatbotPersonality;
  private isInitialized = false;

  constructor() {
    this.personality = {
      name: 'MindfulBot',
      tone: 'supportive',
      expertise: ['mental health', 'wellness', 'stress management', 'sleep optimization'],
      communicationStyle: 'empathetic'
    };
  }

  async initialize(): Promise<void> {
    try {
      // Load OpenAI API key from storage
      let apiKey = await AsyncStorage.getItem('openai_api_key');
      
      // If no key in storage, use default key (for development)
      if (!apiKey) {
        const defaultKey = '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';
        apiKey = defaultKey;
        // Save it to storage for future use
        await AsyncStorage.setItem('openai_api_key', defaultKey);
      }

      try {
        const { default: OpenAI } = await import('openai');
        this.openai = new OpenAI({
          apiKey: apiKey,
          dangerouslyAllowBrowser: true,
        });
      } catch (sdkError) {
        console.warn('OpenAI SDK not available in this environment; using mock responses.', sdkError);
        this.openai = null;
      }

      await this.loadChatHistory();
      this.isInitialized = true;
      console.log('ChatbotService initialized with OpenAI API');
    } catch (error) {
      console.error('Failed to initialize chatbot service:', error);
      this.isInitialized = true; // Continue with mock responses
    }
  }

  async setApiKey(apiKey: string): Promise<void> {
    await AsyncStorage.setItem('openai_api_key', apiKey);
    try {
      const { default: OpenAI } = await import('openai');
      this.openai = new OpenAI({
        apiKey: apiKey,
        dangerouslyAllowBrowser: true,
      });
    } catch (sdkError) {
      console.warn('Failed to load OpenAI SDK on setApiKey.', sdkError);
      this.openai = null;
    }
    console.log('OpenAI API key updated');
  }

  async sendMessage(userMessage: string): Promise<ChatMessage> {
    const userChatMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
      type: 'text'
    };

    this.chatHistory.push(userChatMessage);

    try {
      const assistantMessage = await this.generateResponse(userMessage);
      this.chatHistory.push(assistantMessage);
      await this.saveChatHistory();
      return assistantMessage;
    } catch (error) {
      console.error('Failed to generate response:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but I\'m having trouble responding right now. Please try again later.',
        timestamp: new Date(),
        type: 'text'
      };
      this.chatHistory.push(errorMessage);
      return errorMessage;
    }
  }

  // Analyze journal content and return a supportive suggestion
  async analyzeJournalThoughts(thoughts: string, mood?: number, stress?: number): Promise<string> {
    const safeThoughts = (thoughts || '').slice(0, 800);

    if (!this.openai) {
      // Heuristic fallback
      const t = safeThoughts.toLowerCase();
      const parts: string[] = [];
      if (mood !== undefined) {
        if (mood <= 3) parts.push('Your mood seems low; be kind to yourself today.');
        else if (mood <= 6) parts.push('Your mood is moderate; small uplifting actions can help.');
        else parts.push('Your mood looks good; keep nurturing it with positives.');
      }
      if (stress !== undefined) {
        if (stress >= 7) parts.push('Stress appears high; try a short breathing exercise now.');
      }
      if (t.includes('future') || t.includes('worry') || t.includes('anx')) {
        parts.push('It’s normal to worry about the future; ground yourself in the present moment.');
      }
      if (parts.length === 0) {
        parts.push('Thanks for sharing. Consider a brief walk or journaling more to process feelings.');
      }
      return parts.join(' ');
    }

    try {
      const system = `You are a supportive, concise mental health companion. Summarize their feelings and give 2-3 short, actionable, non-clinical suggestions. Avoid medical advice.`;
      const user = `Mood (1-10): ${mood ?? 'N/A'}\nStress (1-10): ${stress ?? 'N/A'}\nThoughts: ${safeThoughts}`;

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        max_tokens: 220,
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content?.trim() || 'Thanks for sharing. You’re doing your best—try a short breathing exercise and hydration.';
    } catch (err) {
      console.warn('OpenAI analyzeJournalThoughts failed, falling back.', err);
      return 'Thanks for sharing. Try a brief breathing exercise and note one small thing you can control today.';
    }
  }

  private async generateResponse(userMessage: string): Promise<ChatMessage> {
    if (!this.openai) {
      return this.generateMockResponse(userMessage);
    }

    try {
      // Get current context
      const context = await this.buildContext();
      
      const systemPrompt = this.buildSystemPrompt();
      const messages = [
        { role: 'system' as const, content: systemPrompt },
        ...this.chatHistory.slice(-10).map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content
        })),
        { role: 'user' as const, content: userMessage }
      ];

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: messages,
        max_tokens: 500,
        temperature: 0.7,
      });

      const response = completion.choices[0]?.message?.content || 'I apologize, but I cannot respond right now.';

      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        type: 'text'
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.generateMockResponse(userMessage);
    }
  }

  private buildSystemPrompt(): string {
    const context = this.buildContextString();
    
    return `You are ${this.personality.name}, a supportive AI mental health companion. Your role is to:

1. Provide empathetic, non-judgmental support
2. Offer evidence-based mental health advice
3. Suggest personalized wellness activities
4. Help users understand their health data
5. Encourage positive mental health practices

Personality: ${this.personality.tone}, ${this.personality.communicationStyle}
Expertise: ${this.personality.expertise.join(', ')}

Current user context:
${context}

Guidelines:
- Always prioritize user safety and encourage professional help when needed
- Be supportive and encouraging
- Provide actionable, personalized advice
- Use the health data and journal insights to give relevant suggestions
- Keep responses concise but helpful
- Never provide medical diagnoses or replace professional therapy
- If user mentions self-harm or suicide, encourage immediate professional help

Respond in a warm, supportive manner that reflects your personality.`;
  }

  private async buildContext(): Promise<string> {
    const healthSummary = await HealthDataService.getDailySummary(new Date());
    const recentJournalEntries = await JournalService.listJournalEntries(3);
    const insights = await MLService.analyzeUserData();
    const recommendations = await MLService.generatePersonalizedRecommendations();

    return this.buildContextString(healthSummary, recentJournalEntries, insights, recommendations);
  }

  private buildContextString(
    healthSummary?: DailyHealthSummary,
    journalEntries?: JournalEntry[],
    insights?: MLInsight[],
    recommendations?: PersonalizedRecommendation[]
  ): string {
    let context = '';

    if (healthSummary) {
      context += `Health Data (Today):
- Heart Rate: ${healthSummary.averageHeartRate.toFixed(0)} bpm
- Steps: ${healthSummary.totalSteps}
- Sleep: ${healthSummary.sleepHours.toFixed(1)} hours
- Stress Level: ${healthSummary.stressLevel}/10
- Mood Score: ${healthSummary.moodScore}/10

`;
    }

    if (journalEntries && journalEntries.length > 0) {
      const latest = journalEntries[0];
      context += `Recent Journal Entry:
- Mood: ${latest.mood}/10
- Anxiety: ${latest.anxiety}/10
- Depression: ${latest.depression}/10
- Stress: ${latest.stress}/10
- Sleep Quality: ${latest.sleepQuality}/10
- Recent thoughts: ${latest.thoughts.substring(0, 100)}...

`;
    }

    if (insights && insights.length > 0) {
      const highPriorityInsights = insights.filter(i => i.priority === 'high');
      if (highPriorityInsights.length > 0) {
        context += `Key Insights:
${highPriorityInsights.map(i => `- ${i.message}`).join('\n')}

`;
      }
    }

    if (recommendations && recommendations.length > 0) {
      const topRecommendations = recommendations.slice(0, 3);
      context += `Personalized Recommendations:
${topRecommendations.map(r => `- ${r.title}: ${r.description}`).join('\n')}

`;
    }

    return context;
  }

  private generateMockResponse(userMessage: string): ChatMessage {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('mood') || lowerMessage.includes('feel')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'I understand you\'re sharing about your mood. Remember that it\'s completely normal to have ups and downs. Based on your recent data, I notice you might benefit from some mood-boosting activities. Would you like me to suggest some personalized activities that could help?',
        timestamp: new Date(),
        type: 'suggestion'
      };
    }
    
    if (lowerMessage.includes('sleep') || lowerMessage.includes('tired')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'Sleep is so important for your mental wellbeing. I can see from your data that sleep quality might be an area we can work on. Let me suggest some sleep hygiene practices that could help you get better rest.',
        timestamp: new Date(),
        type: 'suggestion'
      };
    }
    
    if (lowerMessage.includes('stress') || lowerMessage.includes('anxiety')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'I hear that you\'re dealing with stress or anxiety. These feelings are completely valid, and there are many effective strategies we can explore together. Would you like to try some breathing exercises or mindfulness techniques?',
        timestamp: new Date(),
        type: 'suggestion'
      };
    }
    
    if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'I\'m here to support you on your mental health journey. I can help you understand your health data, suggest personalized activities, and provide encouragement. What specific area would you like to focus on today?',
        timestamp: new Date(),
        type: 'text'
      };
    }

    // Default response
    return {
      id: Date.now().toString(),
      role: 'assistant',
      content: 'Thank you for sharing that with me. I\'m here to support you and help you on your mental health journey. Is there anything specific you\'d like to talk about or work on together?',
      timestamp: new Date(),
      type: 'text'
    };
  }

  async generateProactiveMessage(): Promise<ChatMessage | null> {
    try {
      const insights = await MLService.analyzeUserData();
      const recommendations = await MLService.generatePersonalizedRecommendations();
      const healthSummary = await HealthDataService.getDailySummary(new Date());
      const recentJournalEntries = await JournalService.listJournalEntries(1);

      // Check if we should send a proactive message
      const shouldSendMessage = this.shouldSendProactiveMessage(insights, healthSummary, recentJournalEntries);
      
      if (!shouldSendMessage) return null;

      const message = this.createProactiveMessage(insights, recommendations, healthSummary);
      this.chatHistory.push(message);
      await this.saveChatHistory();
      
      return message;
    } catch (error) {
      console.error('Failed to generate proactive message:', error);
      return null;
    }
  }

  private shouldSendProactiveMessage(
    insights: MLInsight[],
    healthSummary: DailyHealthSummary,
    journalEntries: JournalEntry[]
  ): boolean {
    // Send proactive message if:
    // 1. High priority insights exist
    // 2. User hasn't journaled today
    // 3. Health metrics indicate concern
    // 4. Haven't sent a proactive message today

    const hasHighPriorityInsights = insights.some(i => i.priority === 'high');
    const hasJournaledToday = journalEntries.length > 0 && 
      new Date(journalEntries[0].timestamp).toDateString() === new Date().toDateString();
    const healthConcerns = healthSummary.stressLevel > 7 || healthSummary.moodScore < 5;
    const lastProactiveMessage = this.chatHistory
      .filter(m => m.type === 'suggestion' || m.type === 'insight')
      .pop();
    
    const lastProactiveToday = lastProactiveMessage && 
      new Date(lastProactiveMessage.timestamp).toDateString() === new Date().toDateString();

    return (hasHighPriorityInsights || (!hasJournaledToday && healthConcerns)) && !lastProactiveToday;
  }

  private createProactiveMessage(
    insights: MLInsight[],
    recommendations: PersonalizedRecommendation[],
    healthSummary: DailyHealthSummary
  ): ChatMessage {
    const highPriorityInsights = insights.filter(i => i.priority === 'high');
    const topRecommendation = recommendations[0];

    if (highPriorityInsights.length > 0) {
      const insight = highPriorityInsights[0];
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Hi! I noticed something in your recent data that I wanted to share with you: ${insight.message}. I have some suggestions that might help. Would you like to hear them?`,
        timestamp: new Date(),
        type: 'insight',
        metadata: { insight }
      };
    }

    if (topRecommendation) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Good ${this.getTimeOfDay()}! I have a personalized recommendation for you today: ${topRecommendation.title}. ${topRecommendation.description} This could help with your current goals. Would you like to try it?`,
        timestamp: new Date(),
        type: 'suggestion',
        metadata: { recommendation: topRecommendation }
      };
    }

    if (healthSummary.moodScore < 6) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'Hi there! I noticed your mood might need a little boost today. How are you feeling? I\'m here to support you and have some activities that might help lift your spirits.',
        timestamp: new Date(),
        type: 'suggestion'
      };
    }

    return {
      id: Date.now().toString(),
      role: 'assistant',
      content: 'Good morning! How are you feeling today? I\'m here to support you and help you make the most of your mental health journey.',
      timestamp: new Date(),
      type: 'text'
    };
  }

  private getTimeOfDay(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  }

  async getChatHistory(): Promise<ChatMessage[]> {
    return this.chatHistory;
  }

  async clearChatHistory(): Promise<void> {
    this.chatHistory = [];
    await this.saveChatHistory();
  }

  private async loadChatHistory(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('chatHistory');
      if (stored) {
        this.chatHistory = JSON.parse(stored).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  }

  private async saveChatHistory(): Promise<void> {
    try {
      await AsyncStorage.setItem('chatHistory', JSON.stringify(this.chatHistory));
    } catch (error) {
      console.error('Failed to save chat history:', error);
    }
  }

  updatePersonality(personality: Partial<ChatbotPersonality>): void {
    this.personality = { ...this.personality, ...personality };
  }

  getPersonality(): ChatbotPersonality {
    return this.personality;
  }
}

export const ChatbotService = new ChatbotServiceClass();
