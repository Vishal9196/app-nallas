import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { Card, Title, Paragraph, Button, ProgressBar } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';

import { HealthDataService, DailyHealthSummary } from '../services/HealthDataService';
import { JournalService, JournalEntry } from '../services/JournalService';
import { MLService, MLInsight, PersonalizedRecommendation } from '../services/MLService';
import { ChatbotService, ChatMessage } from '../services/ChatbotService';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface DashboardScreenProps {
  navigation: any;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const [healthSummary, setHealthSummary] = useState<DailyHealthSummary | null>(null);
  const [recentJournalEntry, setRecentJournalEntry] = useState<JournalEntry | null>(null);
  const [insights, setInsights] = useState<MLInsight[]>([]);
  const [recommendations, setRecommendations] = useState<PersonalizedRecommendation[]>([]);
  const [proactiveMessage, setProactiveMessage] = useState<ChatMessage | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
    checkForProactiveMessage();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load health data
      await HealthDataService.collectCurrentData();
      const summary = await HealthDataService.getDailySummary(new Date());
      setHealthSummary(summary);

      // Load journal data
      const journalEntries = await JournalService.listJournalEntries(1);
      setRecentJournalEntry(journalEntries[0] || null);

      // Load ML insights and recommendations
      const mlInsights = await MLService.analyzeUserData();
      const mlRecommendations = await MLService.generatePersonalizedRecommendations();
      setInsights(mlInsights);
      setRecommendations(mlRecommendations);

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkForProactiveMessage = async () => {
    try {
      const message = await ChatbotService.generateProactiveMessage();
      setProactiveMessage(message);
    } catch (error) {
      console.error('Failed to check for proactive message:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    await checkForProactiveMessage();
    setRefreshing(false);
  };

  const getMoodEmoji = (moodScore: number): string => {
    if (moodScore >= 8) return '😊';
    if (moodScore >= 6) return '🙂';
    if (moodScore >= 4) return '😐';
    if (moodScore >= 2) return '😔';
    return '😢';
  };

  const getMoodColor = (moodScore: number): string => {
    if (moodScore >= 8) return '#4CAF50';
    if (moodScore >= 6) return '#8BC34A';
    if (moodScore >= 4) return '#FFC107';
    if (moodScore >= 2) return '#FF9800';
    return '#F44336';
  };

  const getStressColor = (stressLevel: number): string => {
    if (stressLevel <= 3) return '#4CAF50';
    if (stressLevel <= 6) return '#FFC107';
    return '#F44336';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading your wellness data...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Welcome Section */}
      <LinearGradient
        colors={['#4A90E2', '#357ABD']}
        style={styles.welcomeSection}
      >
        <Animatable.View animation="fadeInDown" duration={1000}>
          <Text style={styles.welcomeText}>Good {getTimeOfDay()}!</Text>
          <Text style={styles.subtitleText}>How are you feeling today?</Text>
        </Animatable.View>
      </LinearGradient>

      {/* Proactive Message */}
      {proactiveMessage && (
        <Animatable.View animation="fadeInUp" duration={800} style={styles.proactiveMessageContainer}>
          <Card style={styles.proactiveMessageCard}>
            <Card.Content>
              <View style={styles.proactiveMessageHeader}>
                <MaterialIcons name="psychology" size={24} color="#4A90E2" />
                <Text style={styles.proactiveMessageTitle}>MindfulBot</Text>
              </View>
              <Text style={styles.proactiveMessageText}>{proactiveMessage.content}</Text>
              <Button
                mode="contained"
                onPress={() => navigation.navigate('Chat')}
                style={styles.proactiveMessageButton}
              >
                Chat Now
              </Button>
            </Card.Content>
          </Card>
        </Animatable.View>
      )}

      {/* Health Overview */}
      {healthSummary && (
        <Animatable.View animation="fadeInUp" duration={1000} delay={200}>
          <Card style={styles.healthCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>Today's Health Overview</Title>
              
              <View style={styles.healthMetrics}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Mood</Text>
                  <Text style={[styles.metricValue, { color: getMoodColor(healthSummary.moodScore) }]}>
                    {getMoodEmoji(healthSummary.moodScore)} {healthSummary.moodScore.toFixed(1)}/10
                  </Text>
                </View>
                
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Steps</Text>
                  <Text style={styles.metricValue}>{healthSummary.totalSteps.toLocaleString()}</Text>
                </View>
                
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Sleep</Text>
                  <Text style={styles.metricValue}>{healthSummary.sleepHours.toFixed(1)}h</Text>
                </View>
                
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Stress</Text>
                  <Text style={[styles.metricValue, { color: getStressColor(healthSummary.stressLevel) }]}>
                    {healthSummary.stressLevel.toFixed(1)}/10
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        </Animatable.View>
      )}

      {/* Quick Actions */}
      <Animatable.View animation="fadeInUp" duration={1000} delay={400}>
        <Card style={styles.quickActionsCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Quick Actions</Title>
            <View style={styles.quickActionsGrid}>
              <TouchableOpacity
                style={styles.quickActionItem}
                onPress={() => navigation.navigate('Journal')}
              >
                <MaterialIcons name="book" size={32} color="#4A90E2" />
                <Text style={styles.quickActionText}>Journal</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.quickActionItem}
                onPress={() => navigation.navigate('Meditation')}
              >
                <MaterialIcons name="self-improvement" size={32} color="#4A90E2" />
                <Text style={styles.quickActionText}>Meditate</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.quickActionItem}
                onPress={() => navigation.navigate('Games')}
              >
                <MaterialIcons name="games" size={32} color="#4A90E2" />
                <Text style={styles.quickActionText}>Games</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.quickActionItem}
                onPress={() => navigation.navigate('Chat')}
              >
                <MaterialIcons name="chat" size={32} color="#4A90E2" />
                <Text style={styles.quickActionText}>Chat</Text>
              </TouchableOpacity>
            </View>
          </Card.Content>
        </Card>
      </Animatable.View>

      {/* Personalized Recommendations (Stubbed) */}
      {recommendations.length > 0 ? (
        <Animatable.View animation="fadeInUp" duration={1000} delay={600}>
          <Card style={styles.recommendationsCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>Personalized Recommendations</Title>
              {recommendations.slice(0, 2).map((rec) => (
                <View key={rec.id || rec.title} style={styles.recommendationItem}>
                  <View style={styles.recommendationHeader}>
                    <MaterialIcons name="lightbulb" size={20} color="#FFC107" />
                    <Text style={styles.recommendationTitle}>{rec.title}</Text>
                  </View>
                  <Text style={styles.recommendationDescription}>{rec.description}</Text>
                  <View style={styles.recommendationMeta}>
                    <Text style={styles.recommendationDuration}>{rec.estimatedDuration} min</Text>
                    <Text style={styles.recommendationDifficulty}>{rec.difficulty}</Text>
                  </View>
                </View>
              ))}
            </Card.Content>
          </Card>
        </Animatable.View>
      ) : (
        <Animatable.View animation="fadeInUp" duration={1000} delay={600}>
          <Card style={styles.recommendationsCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>Personalized Recommendations</Title>
              <Text style={{ color: '#666' }}>Coming soon — ML-powered suggestions will appear here.</Text>
            </Card.Content>
          </Card>
        </Animatable.View>
      )}

      {/* Key Insights (Stubbed) */}
      {insights.length > 0 ? (
        <Animatable.View animation="fadeInUp" duration={1000} delay={800}>
          <Card style={styles.insightsCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>Key Insights</Title>
              {insights.filter(i => i.priority === 'high').slice(0, 2).map((insight) => (
                <View key={insight.id || insight.message} style={styles.insightItem}>
                  <View style={styles.insightHeader}>
                    <MaterialIcons 
                      name={insight.type === 'health' ? 'favorite' : 'psychology'} 
                      size={20} 
                      color={insight.priority === 'high' ? '#F44336' : '#FF9800'} 
                    />
                    <Text style={styles.insightCategory}>{insight.category}</Text>
                  </View>
                  <Text style={styles.insightMessage}>{insight.message}</Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        </Animatable.View>
      ) : (
        <Animatable.View animation="fadeInUp" duration={1000} delay={800}>
          <Card style={styles.insightsCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>Key Insights</Title>
              <Text style={{ color: '#666' }}>Coming soon — insights will be displayed here.</Text>
            </Card.Content>
          </Card>
        </Animatable.View>
      )}

      {/* Recent Journal Entry */}
      {recentJournalEntry && (
        <Animatable.View animation="fadeInUp" duration={1000} delay={1000}>
          <Card style={styles.journalCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>Recent Journal Entry</Title>
              <Text style={styles.journalDate}>
                {new Date(recentJournalEntry.timestamp).toLocaleDateString()}
              </Text>
              <Text style={styles.journalThoughts} numberOfLines={3}>
                {recentJournalEntry.thoughts}
              </Text>
              <Button
                mode="outlined"
                onPress={() => navigation.navigate('Journal')}
                style={styles.journalButton}
              >
                View Full Entry
              </Button>
            </Card.Content>
          </Card>
        </Animatable.View>
      )}

      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
};

const getTimeOfDay = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  welcomeSection: {
    padding: 24,
    paddingTop: 40,
    paddingBottom: 30,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitleText: {
    fontSize: 16,
    color: '#E3F2FD',
  },
  proactiveMessageContainer: {
    margin: 16,
    marginTop: -10,
  },
  proactiveMessageCard: {
    backgroundColor: '#E3F2FD',
    borderLeftWidth: 4,
    borderLeftColor: '#4A90E2',
  },
  proactiveMessageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  proactiveMessageTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginLeft: 8,
  },
  proactiveMessageText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 12,
    lineHeight: 20,
  },
  proactiveMessageButton: {
    alignSelf: 'flex-start',
  },
  healthCard: {
    margin: 16,
    marginTop: 0,
    elevation: 4,
  },
  healthMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    marginTop: 16,
  },
  metricItem: {
    alignItems: 'center',
    minWidth: 70,
    marginVertical: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  quickActionsCard: {
    margin: 16,
    marginTop: 0,
    elevation: 4,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    marginTop: 16,
  },
  quickActionItem: {
    alignItems: 'center',
    padding: 12,
    width: (SCREEN_WIDTH - 64) / 4,
    minWidth: 60,
  },
  quickActionText: {
    fontSize: 12,
    color: '#333',
    marginTop: 8,
    textAlign: 'center',
  },
  recommendationsCard: {
    margin: 16,
    marginTop: 0,
    elevation: 4,
  },
  recommendationItem: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  recommendationDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  recommendationMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  recommendationDuration: {
    fontSize: 12,
    color: '#4A90E2',
    fontWeight: '500',
  },
  recommendationDifficulty: {
    fontSize: 12,
    color: '#666',
    textTransform: 'capitalize',
  },
  insightsCard: {
    margin: 16,
    marginTop: 0,
    elevation: 4,
  },
  insightItem: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800',
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightCategory: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
    textTransform: 'capitalize',
  },
  insightMessage: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  journalCard: {
    margin: 16,
    marginTop: 0,
    elevation: 4,
  },
  journalDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  journalThoughts: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 12,
  },
  journalButton: {
    alignSelf: 'flex-start',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  bottomSpacing: {
    height: 20,
  },
});

export default DashboardScreen;
