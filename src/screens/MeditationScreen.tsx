import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { Card, Title, Button, ProgressBar } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface MeditationSession {
  id: string;
  title: string;
  description: string;
  duration: number; // minutes
  category: 'Breathing' | 'Mindfulness' | 'Sleep' | 'Stress Relief' | 'Focus';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  icon: string;
  color: string;
  benefits: string[];
  completed: boolean;
  progress: number;
}

interface Exercise {
  id: string;
  title: string;
  description: string;
  duration: number;
  type: 'Stretching' | 'Yoga' | 'Cardio' | 'Strength' | 'Balance';
  intensity: 'Low' | 'Medium' | 'High';
  icon: string;
  color: string;
  instructions: string[];
  completed: boolean;
}

interface MeditationScreenProps {
  navigation: any;
}

const MeditationScreen: React.FC<MeditationScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'meditation' | 'exercise'>('meditation');
  const [meditationSessions, setMeditationSessions] = useState<MeditationSession[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSession, setCurrentSession] = useState<MeditationSession | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathRemaining, setBreathRemaining] = useState(0);

  const categories = ['All', 'Breathing', 'Mindfulness', 'Sleep', 'Stress Relief', 'Focus'];

  const completeMeditation = (sessionId: string) => {
    setMeditationSessions(prevSessions =>
      prevSessions.map(session =>
        session.id === sessionId
          ? { ...session, completed: true, progress: 100 }
          : session
      )
    );
    Alert.alert('Meditation Complete!', 'Great job completing your meditation session. Keep up the excellent work!');
  };

  useEffect(() => {
    initializeMeditationSessions();
    initializeExercises();
  }, []);

  // Timer effect for meditation countdown
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isPlaying && timeRemaining > 0 && currentSession) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            // Meditation completed
            completeMeditation(currentSession.id);
            setIsPlaying(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isPlaying, timeRemaining, currentSession]);

  // Guided breathing pattern for demo session
  const isGuidedSession = (session: MeditationSession | null): boolean => {
    if (!session) return false;
    return session.id === 'nose-breathing-peace';
  };

  const getBreathPhaseDuration = (phase: 'inhale' | 'hold' | 'exhale'): number => {
    switch (phase) {
      case 'inhale': return 4;
      case 'hold': return 2;
      case 'exhale': return 4;
    }
  };

  // Breathing phase timer
  useEffect(() => {
    if (!isPlaying || !currentSession || !isGuidedSession(currentSession) || timeRemaining <= 0) {
      return;
    }

    // Initialize remaining if zero
    if (breathRemaining <= 0) {
      setBreathRemaining(getBreathPhaseDuration(breathPhase));
      return;
    }

    const interval = setInterval(() => {
      setBreathRemaining(prev => {
        if (prev <= 1) {
          // Move to next phase
          setBreathPhase((p) => {
            if (p === 'inhale') return 'hold';
            if (p === 'hold') return 'exhale';
            return 'inhale';
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, currentSession, breathPhase, breathRemaining, timeRemaining]);

  const initializeMeditationSessions = () => {
    const sessions: MeditationSession[] = [
      {
        id: 'nose-breathing-peace',
        title: 'Nose Breathing for Peace',
        description: 'Gentle nose breathing meditation to find inner peace and calm',
        duration: 5,
        category: 'Breathing',
        difficulty: 'Beginner',
        icon: 'air',
        color: '#4CAF50',
        benefits: ['Inner peace', 'Calms mind', 'Reduces anxiety', 'Better focus'],
        completed: false,
        progress: 0,
      },
      {
        id: 'peace-meditation',
        title: 'Peace Meditation',
        description: 'Deep meditation to cultivate peace and tranquility within',
        duration: 10,
        category: 'Mindfulness',
        difficulty: 'Beginner',
        icon: 'spa',
        color: '#2196F3',
        benefits: ['Inner peace', 'Emotional balance', 'Stress relief', 'Mental clarity'],
        completed: false,
        progress: 0,
      },
      {
        id: 'breathing-basics',
        title: 'Basic Breathing',
        description: 'Simple breathing exercise to calm your mind and body',
        duration: 5,
        category: 'Breathing',
        difficulty: 'Beginner',
        icon: 'air',
        color: '#4CAF50',
        benefits: ['Reduces stress', 'Improves focus', 'Calms anxiety'],
        completed: false,
        progress: 0,
      },
      {
        id: 'body-scan',
        title: 'Body Scan',
        description: 'Progressive relaxation through body awareness',
        duration: 15,
        category: 'Mindfulness',
        difficulty: 'Beginner',
        icon: 'accessibility',
        color: '#2196F3',
        benefits: ['Deep relaxation', 'Body awareness', 'Stress relief'],
        completed: false,
        progress: 0,
      },
      {
        id: 'sleep-meditation',
        title: 'Sleep Meditation',
        description: 'Guided meditation to help you fall asleep peacefully',
        duration: 20,
        category: 'Sleep',
        difficulty: 'Beginner',
        icon: 'bedtime',
        color: '#9C27B0',
        benefits: ['Better sleep', 'Relaxation', 'Reduced insomnia'],
        completed: false,
        progress: 0,
      },
      {
        id: 'stress-relief',
        title: 'Stress Relief',
        description: 'Powerful meditation to release tension and stress',
        duration: 10,
        category: 'Stress Relief',
        difficulty: 'Intermediate',
        icon: 'spa',
        color: '#FF9800',
        benefits: ['Stress reduction', 'Emotional balance', 'Inner peace'],
        completed: false,
        progress: 0,
      },
      {
        id: 'focus-meditation',
        title: 'Focus & Concentration',
        description: 'Enhance your mental clarity and concentration',
        duration: 12,
        category: 'Focus',
        difficulty: 'Intermediate',
        icon: 'center-focus-strong',
        color: '#3F51B5',
        benefits: ['Better focus', 'Mental clarity', 'Improved productivity'],
        completed: false,
        progress: 0,
      },
      {
        id: 'loving-kindness',
        title: 'Loving Kindness',
        description: 'Cultivate compassion and positive emotions',
        duration: 18,
        category: 'Mindfulness',
        difficulty: 'Advanced',
        icon: 'favorite',
        color: '#E91E63',
        benefits: ['Increased compassion', 'Positive emotions', 'Better relationships'],
        completed: false,
        progress: 0,
      },
    ];

    setMeditationSessions(sessions);
  };

  const initializeExercises = () => {
    const exerciseList: Exercise[] = [
      {
        id: 'morning-stretch',
        title: 'Morning Stretch',
        description: 'Gentle stretches to start your day with energy',
        duration: 10,
        type: 'Stretching',
        intensity: 'Low',
        icon: 'fitness-center',
        color: '#4CAF50',
        instructions: [
          'Stand with feet shoulder-width apart',
          'Reach arms overhead and stretch',
          'Bend forward and touch toes',
          'Rotate shoulders in circles',
          'Take deep breaths throughout'
        ],
        completed: false,
      },
      {
        id: 'yoga-flow',
        title: 'Yoga Flow',
        description: 'Flowing yoga sequence for flexibility and strength',
        duration: 20,
        type: 'Yoga',
        intensity: 'Medium',
        icon: 'self-improvement',
        color: '#FF9800',
        instructions: [
          'Start in mountain pose',
          'Flow into downward dog',
          'Move to warrior pose',
          'Transition to child\'s pose',
          'End in savasana'
        ],
        completed: false,
      },
      {
        id: 'cardio-burst',
        title: 'Cardio Burst',
        description: 'High-energy cardio to boost mood and energy',
        duration: 15,
        type: 'Cardio',
        intensity: 'High',
        icon: 'directions-run',
        color: '#F44336',
        instructions: [
          'Start with light jogging in place',
          'Add jumping jacks',
          'Include high knees',
          'Finish with cool-down stretches',
          'Stay hydrated throughout'
        ],
        completed: false,
      },
      {
        id: 'balance-practice',
        title: 'Balance Practice',
        description: 'Improve stability and core strength',
        duration: 12,
        type: 'Balance',
        intensity: 'Medium',
        icon: 'panorama-fish-eye',
        color: '#9C27B0',
        instructions: [
          'Stand on one leg for 30 seconds',
          'Switch to other leg',
          'Try tree pose',
          'Practice heel-to-toe walking',
          'Focus on your breathing'
        ],
        completed: false,
      },
    ];

    setExercises(exerciseList);
  };

  const filteredSessions = selectedCategory === 'All' 
    ? meditationSessions 
    : meditationSessions.filter(session => session.category === selectedCategory);

  const startMeditation = (session: MeditationSession) => {
    setCurrentSession(session);
    setTimeRemaining(session.duration * 60); // Convert to seconds
    setIsPlaying(true);
    if (isGuidedSession(session)) {
      setBreathPhase('inhale');
      setBreathRemaining(getBreathPhaseDuration('inhale'));
    } else {
      setBreathRemaining(0);
    }
  };

  const startExercise = (exercise: Exercise) => {
    Alert.alert(
      'Exercise Starting',
      `Starting ${exercise.title}...\n\nDuration: ${exercise.duration} minutes\nIntensity: ${exercise.intensity}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Start', 
          onPress: () => {
            // Simulate exercise completion
            setTimeout(() => {
              completeExercise(exercise.id);
            }, 2000);
          }
        }
      ]
    );
  };

  const completeExercise = (exerciseId: string) => {
    setExercises(prevExercises => 
      prevExercises.map(exercise => 
        exercise.id === exerciseId 
          ? { ...exercise, completed: true }
          : exercise
      )
    );
    Alert.alert('Great job!', 'You completed the exercise! Keep up the great work!');
  };

  const stopMeditation = () => {
    setIsPlaying(false);
    setCurrentSession(null);
    setTimeRemaining(0);
    setBreathRemaining(0);
  };

  const getDifficultyColor = (difficulty: string): string => {
    switch (difficulty) {
      case 'Beginner': return '#4CAF50';
      case 'Intermediate': return '#FF9800';
      case 'Advanced': return '#F44336';
      default: return '#666';
    }
  };

  const getIntensityColor = (intensity: string): string => {
    switch (intensity) {
      case 'Low': return '#4CAF50';
      case 'Medium': return '#FF9800';
      case 'High': return '#F44336';
      default: return '#666';
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Cross-platform Slider: use Paper's if available, otherwise fallback
  let PaperSlider: any = null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    PaperSlider = require('react-native-paper').Slider;
  } catch {}

  const FallbackSlider: React.FC<{
    style?: any;
    minimumValue?: number;
    maximumValue?: number;
    value: number;
    onValueChange: (v: number) => void;
  }> = ({ value, onValueChange, minimumValue = 0, maximumValue = 1 }) => {
    const step = 0.1;
    const decrement = () => onValueChange(Math.max(minimumValue, Math.round((value - step) * 10) / 10));
    const increment = () => onValueChange(Math.min(maximumValue, Math.round((value + step) * 10) / 10));
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Button mode="outlined" compact onPress={decrement}>-</Button>
        <Text style={{ width: 34, textAlign: 'center', color: '#333' }}>{value.toFixed(1)}</Text>
        <Button mode="outlined" compact onPress={increment}>+</Button>
      </View>
    );
  };

  const SliderControl = PaperSlider || FallbackSlider;

  const renderMeditationSession = (session: MeditationSession, index: number) => (
    <Animatable.View
      key={session.id}
      animation="fadeInUp"
      duration={600}
      delay={index * 100}
    >
      <Card style={styles.sessionCard}>
        <LinearGradient
          colors={[session.color, `${session.color}CC`]}
          style={styles.sessionGradient}
        >
          <Card.Content style={styles.sessionContent}>
            <View style={styles.sessionHeader}>
              <View style={styles.sessionIconContainer}>
                <MaterialIcons name={session.icon} size={32} color="#FFFFFF" />
              </View>
              <View style={styles.sessionInfo}>
                <Title style={styles.sessionTitle}>{session.title}</Title>
                <Text style={styles.sessionDescription}>{session.description}</Text>
              </View>
            </View>

            <View style={styles.sessionMeta}>
              <View style={styles.sessionMetaItem}>
                <MaterialIcons name="schedule" size={16} color="#FFFFFF" />
                <Text style={styles.sessionMetaText}>{session.duration} min</Text>
              </View>
              <View style={styles.sessionMetaItem}>
                <MaterialIcons name="trending-up" size={16} color="#FFFFFF" />
                <Text style={[styles.sessionMetaText, { color: getDifficultyColor(session.difficulty) }]}>
                  {session.difficulty}
                </Text>
              </View>
            </View>

            <View style={styles.benefitsContainer}>
              <Text style={styles.benefitsTitle}>Benefits:</Text>
              <View style={styles.benefitsList}>
                {session.benefits.map((benefit, idx) => (
                  <View key={idx} style={styles.benefitItem}>
                    <MaterialIcons name="check-circle" size={14} color="#FFFFFF" />
                    <Text style={styles.benefitText}>{benefit}</Text>
                  </View>
                ))}
              </View>
            </View>

            {session.completed && (
              <View style={styles.completedContainer}>
                <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.completedText}>Completed!</Text>
              </View>
            )}

            <Button
              mode="contained"
              onPress={() => startMeditation(session)}
              style={[
                styles.playButton,
                { backgroundColor: session.completed ? '#4CAF50' : '#FFFFFF' }
              ]}
              labelStyle={[
                styles.playButtonText,
                { color: session.completed ? '#FFFFFF' : session.color }
              ]}
            >
              {session.completed ? 'Practice Again' : 'Start Meditation'}
            </Button>
          </Card.Content>
        </LinearGradient>
      </Card>
    </Animatable.View>
  );

  const renderExercise = (exercise: Exercise, index: number) => (
    <Animatable.View
      key={exercise.id}
      animation="fadeInUp"
      duration={600}
      delay={index * 100}
    >
      <Card style={styles.exerciseCard}>
        <Card.Content>
          <View style={styles.exerciseHeader}>
            <View style={[styles.exerciseIconContainer, { backgroundColor: exercise.color }]}>
              <MaterialIcons name={exercise.icon} size={24} color="#FFFFFF" />
            </View>
            <View style={styles.exerciseInfo}>
              <Title style={styles.exerciseTitle}>{exercise.title}</Title>
              <Text style={styles.exerciseDescription}>{exercise.description}</Text>
            </View>
          </View>

          <View style={styles.exerciseMeta}>
            <View style={styles.exerciseMetaItem}>
              <MaterialIcons name="schedule" size={16} color="#666" />
              <Text style={styles.exerciseMetaText}>{exercise.duration} min</Text>
            </View>
            <View style={styles.exerciseMetaItem}>
              <MaterialIcons name="fitness-center" size={16} color="#666" />
              <Text style={[styles.exerciseMetaText, { color: getIntensityColor(exercise.intensity) }]}>
                {exercise.intensity}
              </Text>
            </View>
            <View style={styles.exerciseMetaItem}>
              <MaterialIcons name="category" size={16} color="#666" />
              <Text style={styles.exerciseMetaText}>{exercise.type}</Text>
            </View>
          </View>

          <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsTitle}>Instructions:</Text>
            {exercise.instructions.slice(0, 3).map((instruction, idx) => (
              <Text key={idx} style={styles.instructionText}>
                {idx + 1}. {instruction}
              </Text>
            ))}
            {exercise.instructions.length > 3 && (
              <Text style={styles.moreInstructionsText}>
                +{exercise.instructions.length - 3} more steps
              </Text>
            )}
          </View>

          {exercise.completed && (
            <View style={styles.completedContainer}>
              <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
              <Text style={styles.completedText}>Completed!</Text>
            </View>
          )}

          <Button
            mode="contained"
            onPress={() => startExercise(exercise)}
            style={[
              styles.exerciseButton,
              { backgroundColor: exercise.completed ? '#4CAF50' : exercise.color }
            ]}
            labelStyle={styles.exerciseButtonText}
          >
            {exercise.completed ? 'Do Again' : 'Start Exercise'}
          </Button>
        </Card.Content>
      </Card>
    </Animatable.View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#4A90E2', '#357ABD']}
        style={styles.header}
      >
        <Animatable.View animation="fadeInDown" duration={1000}>
          <Text style={styles.headerTitle}>Meditation & Exercise</Text>
          <Text style={styles.headerSubtitle}>Nurture your mind and body</Text>
        </Animatable.View>
      </LinearGradient>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'meditation' && styles.activeTab]}
          onPress={() => setActiveTab('meditation')}
        >
          <MaterialIcons name="self-improvement" size={20} color={activeTab === 'meditation' ? '#4A90E2' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'meditation' && styles.activeTabText]}>
            Meditation
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'exercise' && styles.activeTab]}
          onPress={() => setActiveTab('exercise')}
        >
          <MaterialIcons name="fitness-center" size={20} color={activeTab === 'exercise' ? '#4A90E2' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'exercise' && styles.activeTabText]}>
            Exercise
          </Text>
        </TouchableOpacity>
      </View>

      {/* Category Filter (for meditation) */}
      {activeTab === 'meditation' && (
        <View style={styles.categoryContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryButton,
                  selectedCategory === category && styles.categoryButtonActive,
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    selectedCategory === category && styles.categoryButtonTextActive,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Meditation Player */}
      {isPlaying && currentSession && !isGuidedSession(currentSession) && (
        <Animatable.View animation="slideInDown" duration={300}>
          <Card style={styles.playerCard}>
            <Card.Content>
              <View style={styles.playerHeader}>
                <View style={styles.playerInfo}>
                  <Text style={styles.playerTitle}>{currentSession.title}</Text>
                  <Text style={styles.playerTime}>{formatTime(timeRemaining)}</Text>
                </View>
                <TouchableOpacity onPress={stopMeditation} style={styles.stopButton}>
                  <MaterialIcons name="stop" size={24} color="#F44336" />
                </TouchableOpacity>
              </View>
              
              <ProgressBar 
                progress={(currentSession.duration * 60 - timeRemaining) / (currentSession.duration * 60)}
                color="#4A90E2"
                style={styles.progressBar}
              />
              
              <View style={styles.volumeContainer}>
                <MaterialIcons name="volume-down" size={20} color="#666" />
                <SliderControl
                  style={styles.volumeSlider}
                  minimumValue={0}
                  maximumValue={1}
                  value={volume}
                  onValueChange={setVolume}
                />
                <MaterialIcons name="volume-up" size={20} color="#666" />
              </View>
            </Card.Content>
          </Card>
        </Animatable.View>
      )}

      {/* Guided Breathing UI (Demo) */}
      {isPlaying && currentSession && isGuidedSession(currentSession) && (
        <Animatable.View animation="fadeIn" duration={300}>
          <Card style={styles.playerCard}>
            <Card.Content>
              <View style={styles.playerHeader}>
                <View style={styles.playerInfo}>
                  <Text style={styles.playerTitle}>{currentSession.title}</Text>
                  <Text style={styles.playerTime}>{formatTime(timeRemaining)}</Text>
                </View>
                <TouchableOpacity onPress={stopMeditation} style={styles.stopButton}>
                  <MaterialIcons name="stop" size={24} color="#F44336" />
                </TouchableOpacity>
              </View>

              <View style={styles.guideContainer}>
                <Text style={styles.guidePrimary}>
                  {breathPhase === 'inhale' ? 'Breathe In' : breathPhase === 'hold' ? 'Hold' : 'Breathe Out'}
                </Text>
                <Text style={styles.guideCountdown}>{breathRemaining || getBreathPhaseDuration(breathPhase)}</Text>
                <ProgressBar
                  progress={
                    1 - (breathRemaining || getBreathPhaseDuration(breathPhase)) / getBreathPhaseDuration(breathPhase)
                  }
                  color={breathPhase === 'inhale' ? '#43A047' : breathPhase === 'hold' ? '#FFC107' : '#F44336'}
                  style={styles.guideProgress}
                />
                <Text style={styles.guideHint}>
                  Follow the on-screen rhythm. Inhale through your nose, hold briefly, then exhale slowly.
                </Text>
              </View>
            </Card.Content>
          </Card>
        </Animatable.View>
      )}

      {/* Content */}
      <ScrollView style={styles.contentContainer}>
        {activeTab === 'meditation' ? (
          filteredSessions.length === 0 ? (
            <Animatable.View animation="fadeIn" duration={1000}>
              <Card style={styles.emptyCard}>
                <Card.Content style={styles.emptyContent}>
                  <MaterialIcons name="self-improvement" size={64} color="#CCCCCC" />
                  <Text style={styles.emptyTitle}>No sessions in this category</Text>
                  <Text style={styles.emptySubtitle}>
                    Try selecting a different category to see more meditation sessions
                  </Text>
                </Card.Content>
              </Card>
            </Animatable.View>
          ) : (
            filteredSessions.map((session) => renderMeditationSession(session, filteredSessions.indexOf(session)))
          )
        ) : (
          exercises.map((exercise) => renderExercise(exercise, exercises.indexOf(exercise)))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#E3F2FD',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#4A90E2',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 8,
  },
  activeTabText: {
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  categoryContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  categoryScroll: {
    paddingHorizontal: 16,
  },
  categoryButton: {
    paddingHorizontal: Math.min(20, SCREEN_WIDTH * 0.05),
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minWidth: 80,
  },
  categoryButtonActive: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  categoryButtonTextActive: {
    color: '#FFFFFF',
  },
  playerCard: {
    margin: 16,
    elevation: 6,
  },
  playerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  playerInfo: {
    flex: 1,
  },
  playerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  playerTime: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  stopButton: {
    padding: 8,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginBottom: 16,
  },
  guideContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  guidePrimary: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  guideCountdown: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginVertical: 8,
  },
  guideProgress: {
    height: 8,
    borderRadius: 4,
    width: '100%',
    marginVertical: 8,
  },
  guideHint: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  volumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  volumeSlider: {
    flex: 1,
    marginHorizontal: 16,
  },
  contentContainer: {
    flex: 1,
    padding: 16,
  },
  sessionCard: {
    marginBottom: 16,
    elevation: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },
  sessionGradient: {
    borderRadius: 12,
  },
  sessionContent: {
    padding: 20,
  },
  sessionHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  sessionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  sessionDescription: {
    fontSize: 14,
    color: '#E3F2FD',
    lineHeight: 20,
  },
  sessionMeta: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  sessionMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  sessionMetaText: {
    fontSize: 12,
    color: '#FFFFFF',
    marginLeft: 4,
  },
  benefitsContainer: {
    marginBottom: 16,
  },
  benefitsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  benefitsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  benefitText: {
    fontSize: 12,
    color: '#E3F2FD',
    marginLeft: 4,
  },
  completedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  completedText: {
    fontSize: 14,
    color: '#4CAF50',
    marginLeft: 8,
    fontWeight: 'bold',
  },
  playButton: {
    borderRadius: 25,
    elevation: 4,
  },
  playButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  exerciseCard: {
    marginBottom: 16,
    elevation: 4,
  },
  exerciseHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  exerciseIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  exerciseDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  exerciseMeta: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  exerciseMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  exerciseMetaText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  instructionsContainer: {
    marginBottom: 16,
  },
  instructionsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    lineHeight: 16,
  },
  moreInstructionsText: {
    fontSize: 12,
    color: '#4A90E2',
    fontStyle: 'italic',
  },
  exerciseButton: {
    borderRadius: 25,
    elevation: 4,
  },
  exerciseButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  emptyCard: {
    marginTop: 40,
    elevation: 4,
  },
  emptyContent: {
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default MeditationScreen;
