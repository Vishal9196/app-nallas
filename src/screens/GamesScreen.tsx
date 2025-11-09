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

interface Game {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  duration: number; // minutes
  category: 'Mindfulness' | 'Cognitive' | 'Emotional' | 'Social';
  benefits: string[];
  completed: boolean;
  progress: number; // 0-100
}

interface GamesScreenProps {
  navigation: any;
}

const GamesScreen: React.FC<GamesScreenProps> = ({ navigation }) => {
  const [games, setGames] = useState<Game[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  const categories = ['All', 'Mindfulness', 'Cognitive', 'Emotional', 'Social'];

  useEffect(() => {
    initializeGames();
  }, []);

  const initializeGames = () => {
    const placeholders: Game[] = [
      { id: 'game-1', title: 'Coming Soon #1', description: 'A relaxing mindfulness mini-game', icon: 'hourglass-empty', color: '#90CAF9', difficulty: 'Easy', duration: 10, category: 'Mindfulness', benefits: ['Relaxation'], completed: false, progress: 0 },
      { id: 'game-2', title: 'Coming Soon #2', description: 'Cognitive focus challenge', icon: 'hourglass-empty', color: '#A5D6A7', difficulty: 'Medium', duration: 12, category: 'Cognitive', benefits: ['Focus'], completed: false, progress: 0 },
      { id: 'game-3', title: 'Coming Soon #3', description: 'Emotional awareness journey', icon: 'hourglass-empty', color: '#FFCC80', difficulty: 'Medium', duration: 15, category: 'Emotional', benefits: ['Awareness'], completed: false, progress: 0 },
      { id: 'game-4', title: 'Coming Soon #4', description: 'Social connection quests', icon: 'hourglass-empty', color: '#CE93D8', difficulty: 'Easy', duration: 8, category: 'Social', benefits: ['Connection'], completed: false, progress: 0 },
    ];
    setGames(placeholders);
  };

  const filteredGames = selectedCategory === 'All' 
    ? games 
    : games.filter(game => game.category === selectedCategory);

  const startGame = (game: Game) => {
    Alert.alert('Coming soon', `${game.title} is being developed. Check back soon!`);
  };

  const completeGame = (gameId: string) => {
    setGames(prevGames => 
      prevGames.map(game => 
        game.id === gameId 
          ? { ...game, completed: true, progress: 100 }
          : game
      )
    );
    Alert.alert('Congratulations!', 'You completed the game! Keep up the great work!');
  };

  const getDifficultyColor = (difficulty: string): string => {
    switch (difficulty) {
      case 'Easy': return '#4CAF50';
      case 'Medium': return '#FF9800';
      case 'Hard': return '#F44336';
      default: return '#666';
    }
  };

  const renderGameCard = (game: Game, index: number) => (
    <Animatable.View
      key={game.id}
      animation="fadeInUp"
      duration={600}
      delay={index * 100}
    >
      <Card style={styles.gameCard}>
        <LinearGradient
          colors={[game.color, `${game.color}CC`]}
          style={styles.gameGradient}
        >
          <Card.Content style={styles.gameContent}>
            <View style={styles.gameHeader}>
              <View style={styles.gameIconContainer}>
                <MaterialIcons name={game.icon} size={32} color="#FFFFFF" />
              </View>
              <View style={styles.gameInfo}>
                <Title style={styles.gameTitle}>{game.title}</Title>
                <Text style={styles.gameDescription}>{game.description}</Text>
              </View>
            </View>

            <View style={styles.gameMeta}>
              <View style={styles.gameMetaItem}>
                <MaterialIcons name="schedule" size={16} color="#FFFFFF" />
                <Text style={styles.gameMetaText}>{game.duration} min</Text>
              </View>
              <View style={styles.gameMetaItem}>
                <MaterialIcons name="trending-up" size={16} color="#FFFFFF" />
                <Text style={[styles.gameMetaText, { color: getDifficultyColor(game.difficulty) }]}>
                  {game.difficulty}
                </Text>
              </View>
            </View>

            <View style={styles.benefitsContainer}>
              <Text style={styles.benefitsTitle}>Benefits:</Text>
              <View style={styles.benefitsList}>
                {game.benefits.map((benefit, idx) => (
                  <View key={idx} style={styles.benefitItem}>
                    <MaterialIcons name="check-circle" size={14} color="#FFFFFF" />
                    <Text style={styles.benefitText}>{benefit}</Text>
                  </View>
                ))}
              </View>
            </View>

            {game.completed && (
              <View style={styles.completedContainer}>
                <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.completedText}>Completed!</Text>
              </View>
            )}

            {game.progress > 0 && game.progress < 100 && (
              <View style={styles.progressContainer}>
                <Text style={styles.progressText}>Progress: {game.progress}%</Text>
                <ProgressBar 
                  progress={game.progress / 100} 
                  color="#FFFFFF" 
                  style={styles.progressBar}
                />
              </View>
            )}

            <Button
              mode="contained"
              onPress={() => startGame(game)}
              style={[
                styles.playButton,
                { backgroundColor: game.completed ? '#4CAF50' : '#FFFFFF' }
              ]}
              labelStyle={[
                styles.playButtonText,
                { color: game.completed ? '#FFFFFF' : game.color }
              ]}
            >
              {game.completed ? 'Play Again' : 'Play Now'}
            </Button>
          </Card.Content>
        </LinearGradient>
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
          <Text style={styles.headerTitle}>Mental Wellness Games</Text>
          <Text style={styles.headerSubtitle}>Play your way to better mental health</Text>
        </Animatable.View>
      </LinearGradient>

      {/* Category Filter */}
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

      {/* Games List */}
      <ScrollView style={styles.gamesContainer}>
        {filteredGames.length === 0 ? (
          <Animatable.View animation="fadeIn" duration={1000}>
            <Card style={styles.emptyCard}>
              <Card.Content style={styles.emptyContent}>
                <MaterialIcons name="games" size={64} color="#CCCCCC" />
                <Text style={styles.emptyTitle}>No games in this category</Text>
                <Text style={styles.emptySubtitle}>
                  Try selecting a different category to see more games
                </Text>
              </Card.Content>
            </Card>
          </Animatable.View>
        ) : (
          filteredGames.map((game) => renderGameCard(game, filteredGames.indexOf(game)))
        )}
      </ScrollView>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <Card style={styles.statsCard}>
          <Card.Content>
            <Title style={styles.statsTitle}>Your Progress</Title>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {games.filter(g => g.completed).length}
                </Text>
                <Text style={styles.statLabel}>Games Completed</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {games.reduce((total, game) => total + game.duration, 0)}
                </Text>
                <Text style={styles.statLabel}>Minutes Played</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {Math.round((games.filter(g => g.completed).length / games.length) * 100) || 0}%
                </Text>
                <Text style={styles.statLabel}>Completion Rate</Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </View>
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
  gamesContainer: {
    flex: 1,
    padding: 16,
  },
  gameCard: {
    marginBottom: 16,
    elevation: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gameGradient: {
    borderRadius: 12,
  },
  gameContent: {
    padding: 20,
  },
  gameHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  gameIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  gameInfo: {
    flex: 1,
  },
  gameTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  gameDescription: {
    fontSize: 14,
    color: '#E3F2FD',
    lineHeight: 20,
  },
  gameMeta: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  gameMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  gameMetaText: {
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
  progressContainer: {
    marginBottom: 12,
  },
  progressText: {
    fontSize: 12,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
  },
  playButton: {
    borderRadius: 25,
    elevation: 4,
  },
  playButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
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
  statsContainer: {
    padding: 16,
    paddingTop: 0,
  },
  statsCard: {
    elevation: 4,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});

export default GamesScreen;
