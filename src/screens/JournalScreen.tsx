import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import { Card, Title, Button, TextInput, Slider, Chip } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';

import { JournalService, JournalEntry } from '../services/JournalService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface JournalScreenProps {
  navigation: any;
}

const JournalScreen: React.FC<JournalScreenProps> = ({ navigation }) => {
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [showNewEntryModal, setShowNewEntryModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  // New entry form state
  const [newEntry, setNewEntry] = useState({
    mood: 5,
    energy: 5,
    stress: 5,
    sleepQuality: 5,
    anxiety: 5,
    depression: 5,
    gratitude: '',
    challenges: '',
    achievements: '',
    thoughts: '',
    activities: [] as string[],
    socialInteraction: 5,
    physicalSymptoms: [] as string[],
    emotionalTriggers: [] as string[],
    copingStrategies: [] as string[],
    goals: '',
    reflection: '',
  });

  const activityOptions = [
    'Exercise', 'Reading', 'Music', 'Cooking', 'Walking', 'Meditation',
    'Socializing', 'Work', 'Study', 'Gaming', 'Art', 'Nature'
  ];

  const symptomOptions = [
    'Headache', 'Fatigue', 'Muscle tension', 'Sleep problems', 'Appetite changes',
    'Digestive issues', 'Racing heart', 'Sweating', 'Dizziness', 'Nausea'
  ];

  const triggerOptions = [
    'Work stress', 'Relationships', 'Health concerns', 'Financial worries',
    'Social situations', 'Family issues', 'Past trauma', 'Future uncertainty'
  ];

  const copingOptions = [
    'Deep breathing', 'Meditation', 'Exercise', 'Talking to someone',
    'Journaling', 'Music', 'Nature walk', 'Creative activities',
    'Professional help', 'Self-care', 'Distraction', 'Problem-solving'
  ];

  useEffect(() => {
    loadJournalEntries();
  }, []);

  const loadJournalEntries = async () => {
    try {
      const entries = await JournalService.listJournalEntries(10);
      setJournalEntries(entries);
    } catch (error) {
      console.error('Failed to load journal entries:', error);
    }
  };

  const saveNewEntry = async () => {
    if (!newEntry.thoughts.trim()) {
      Alert.alert('Required Field', 'Please share your thoughts to complete the entry.');
      return;
    }

    setIsLoading(true);
    try {
      const entryData = {
        ...newEntry,
        date: new Date().toISOString().split('T')[0],
      };

      await JournalService.createJournalEntry(entryData);
      setShowNewEntryModal(false);
      resetNewEntry();
      await loadJournalEntries();
      Alert.alert('Success', 'Your journal entry has been saved!');
    } catch (error) {
      console.error('Failed to save journal entry:', error);
      Alert.alert('Error', 'Failed to save journal entry. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetNewEntry = () => {
    setNewEntry({
      mood: 5,
      energy: 5,
      stress: 5,
      sleepQuality: 5,
      anxiety: 5,
      depression: 5,
      gratitude: '',
      challenges: '',
      achievements: '',
      thoughts: '',
      activities: [],
      socialInteraction: 5,
      physicalSymptoms: [],
      emotionalTriggers: [],
      copingStrategies: [],
      goals: '',
      reflection: '',
    });
  };

  const toggleArrayItem = (array: string[], item: string, setter: (items: string[]) => void) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item));
    } else {
      setter([...array, item]);
    }
  };

  const getMoodEmoji = (mood: number): string => {
    if (mood >= 8) return '😊';
    if (mood >= 6) return '🙂';
    if (mood >= 4) return '😐';
    if (mood >= 2) return '😔';
    return '😢';
  };

  const getMoodColor = (mood: number): string => {
    if (mood >= 8) return '#4CAF50';
    if (mood >= 6) return '#8BC34A';
    if (mood >= 4) return '#FFC107';
    if (mood >= 2) return '#FF9800';
    return '#F44336';
  };

  const renderSlider = (
    label: string,
    value: number,
    onValueChange: (value: number) => void,
    emoji?: string
  ) => (
    <View style={styles.sliderContainer}>
      <Text style={styles.sliderLabel}>
        {label} {emoji && `${emoji} ${value}/10`}
      </Text>
      <Slider
        style={styles.slider}
        minimumValue={1}
        maximumValue={10}
        value={value}
        onValueChange={onValueChange}
        thumbStyle={{ backgroundColor: '#4A90E2' }}
        minimumTrackTintColor="#4A90E2"
        maximumTrackTintColor="#E0E0E0"
      />
    </View>
  );

  const renderChipSelector = (
    label: string,
    options: string[],
    selectedItems: string[],
    onToggle: (item: string) => void
  ) => (
    <View style={styles.chipContainer}>
      <Text style={styles.chipLabel}>{label}</Text>
      <View style={styles.chipRow}>
        {options.map((option) => (
          <Chip
            key={option}
            selected={selectedItems.includes(option)}
            onPress={() => onToggle(option)}
            style={[
              styles.chip,
              selectedItems.includes(option) && styles.chipSelected,
            ]}
            textStyle={styles.chipText}
          >
            {option}
          </Chip>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mental Health Journal</Text>
        <Text style={styles.headerSubtitle}>Track your thoughts and feelings</Text>
        <TouchableOpacity
          style={styles.newEntryButton}
          onPress={() => setShowNewEntryModal(true)}
        >
          <MaterialIcons name="add" size={24} color="#FFFFFF" />
          <Text style={styles.newEntryButtonText}>New Entry</Text>
        </TouchableOpacity>
      </View>

      {/* Journal Entries */}
      <ScrollView style={styles.entriesContainer}>
        {journalEntries.length === 0 ? (
          <Animatable.View animation="fadeIn" duration={1000}>
            <Card style={styles.emptyCard}>
              <Card.Content style={styles.emptyContent}>
                <MaterialIcons name="book" size={64} color="#CCCCCC" />
                <Text style={styles.emptyTitle}>No entries yet</Text>
                <Text style={styles.emptySubtitle}>
                  Start your mental health journey by creating your first journal entry
                </Text>
                <Button
                  mode="contained"
                  onPress={() => setShowNewEntryModal(true)}
                  style={styles.emptyButton}
                >
                  Create First Entry
                </Button>
              </Card.Content>
            </Card>
          </Animatable.View>
        ) : (
          journalEntries.map((entry, index) => (
            <Animatable.View
              key={entry.id || entry.timestamp.toString()}
              animation="fadeInUp"
              duration={600}
              delay={index * 100}
            >
              <Card style={styles.entryCard}>
                <Card.Content>
                  <View style={styles.entryHeader}>
                    <View style={styles.entryDateContainer}>
                      <Text style={styles.entryDate}>
                        {new Date(entry.timestamp).toLocaleDateString()}
                      </Text>
                      <Text style={styles.entryTime}>
                        {new Date(entry.timestamp).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </Text>
                    </View>
                    <View style={styles.moodContainer}>
                      <Text style={styles.moodEmoji}>{getMoodEmoji(entry.mood)}</Text>
                      <Text style={[styles.moodScore, { color: getMoodColor(entry.mood) }]}>
                        {entry.mood}/10
                      </Text>
                    </View>
                  </View>

                  {entry.thoughts && (
                    <View style={styles.thoughtsContainer}>
                      <Text style={styles.thoughtsLabel}>Thoughts:</Text>
                      <Text style={styles.thoughtsText} numberOfLines={3}>
                        {entry.thoughts}
                      </Text>
                    </View>
                  )}

                  <View style={styles.metricsContainer}>
                    <View style={styles.metricItem}>
                      <Text style={styles.metricLabel}>Anxiety</Text>
                      <Text style={styles.metricValue}>{entry.anxiety}/10</Text>
                    </View>
                    <View style={styles.metricItem}>
                      <Text style={styles.metricLabel}>Stress</Text>
                      <Text style={styles.metricValue}>{entry.stress}/10</Text>
                    </View>
                    <View style={styles.metricItem}>
                      <Text style={styles.metricLabel}>Sleep</Text>
                      <Text style={styles.metricValue}>{entry.sleepQuality}/10</Text>
                    </View>
                  </View>

                  {entry.activities.length > 0 && (
                    <View style={styles.activitiesContainer}>
                      <Text style={styles.activitiesLabel}>Activities:</Text>
                      <View style={styles.activitiesChips}>
                        {entry.activities.slice(0, 3).map((activity) => (
                          <Chip key={activity} style={styles.activityChip} textStyle={styles.activityChipText}>
                            {activity}
                          </Chip>
                        ))}
                        {entry.activities.length > 3 && (
                          <Chip style={styles.activityChip} textStyle={styles.activityChipText}>
                            +{entry.activities.length - 3} more
                          </Chip>
                        )}
                      </View>
                    </View>
                  )}

                  <TouchableOpacity
                    style={styles.viewFullButton}
                    onPress={() => setSelectedEntry(entry)}
                  >
                    <Text style={styles.viewFullButtonText}>View Full Entry</Text>
                    <MaterialIcons name="arrow-forward" size={16} color="#4A90E2" />
                  </TouchableOpacity>
                </Card.Content>
              </Card>
            </Animatable.View>
          ))
        )}
      </ScrollView>

      {/* New Entry Modal */}
      <Modal
        visible={showNewEntryModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowNewEntryModal(false)}>
              <Text style={styles.modalCancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Journal Entry</Text>
            <TouchableOpacity onPress={saveNewEntry} disabled={isLoading}>
              <Text style={[styles.modalSaveButton, isLoading && styles.modalSaveButtonDisabled]}>
                Save
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Mood Sliders */}
            <Card style={styles.sectionCard}>
              <Card.Content>
                <Title style={styles.sectionTitle}>How are you feeling?</Title>
                {renderSlider('Mood', newEntry.mood, (value) => setNewEntry({...newEntry, mood: value}), getMoodEmoji(newEntry.mood))}
                {renderSlider('Energy Level', newEntry.energy, (value) => setNewEntry({...newEntry, energy: value}))}
                {renderSlider('Stress Level', newEntry.stress, (value) => setNewEntry({...newEntry, stress: value}))}
                {renderSlider('Sleep Quality', newEntry.sleepQuality, (value) => setNewEntry({...newEntry, sleepQuality: value}))}
                {renderSlider('Anxiety Level', newEntry.anxiety, (value) => setNewEntry({...newEntry, anxiety: value}))}
                {renderSlider('Depression Level', newEntry.depression, (value) => setNewEntry({...newEntry, depression: value}))}
                {renderSlider('Social Interaction', newEntry.socialInteraction, (value) => setNewEntry({...newEntry, socialInteraction: value}))}
              </Card.Content>
            </Card>

            {/* Text Inputs */}
            <Card style={styles.sectionCard}>
              <Card.Content>
                <Title style={styles.sectionTitle}>Reflection</Title>
                <TextInput
                  label="What's on your mind today?"
                  value={newEntry.thoughts}
                  onChangeText={(text) => setNewEntry({...newEntry, thoughts: text})}
                  multiline
                  numberOfLines={4}
                  style={styles.textInput}
                  mode="outlined"
                />
                <TextInput
                  label="What are you grateful for?"
                  value={newEntry.gratitude}
                  onChangeText={(text) => setNewEntry({...newEntry, gratitude: text})}
                  multiline
                  numberOfLines={2}
                  style={styles.textInput}
                  mode="outlined"
                />
                <TextInput
                  label="What challenges did you face?"
                  value={newEntry.challenges}
                  onChangeText={(text) => setNewEntry({...newEntry, challenges: text})}
                  multiline
                  numberOfLines={2}
                  style={styles.textInput}
                  mode="outlined"
                />
                <TextInput
                  label="What did you achieve today?"
                  value={newEntry.achievements}
                  onChangeText={(text) => setNewEntry({...newEntry, achievements: text})}
                  multiline
                  numberOfLines={2}
                  style={styles.textInput}
                  mode="outlined"
                />
                <TextInput
                  label="Goals for tomorrow"
                  value={newEntry.goals}
                  onChangeText={(text) => setNewEntry({...newEntry, goals: text})}
                  multiline
                  numberOfLines={2}
                  style={styles.textInput}
                  mode="outlined"
                />
              </Card.Content>
            </Card>

            {/* Chip Selectors */}
            <Card style={styles.sectionCard}>
              <Card.Content>
                <Title style={styles.sectionTitle}>Activities & Experiences</Title>
                {renderChipSelector(
                  'Activities Today',
                  activityOptions,
                  newEntry.activities,
                  (item) => toggleArrayItem(newEntry.activities, item, (items) => setNewEntry({...newEntry, activities: items}))
                )}
                {renderChipSelector(
                  'Physical Symptoms',
                  symptomOptions,
                  newEntry.physicalSymptoms,
                  (item) => toggleArrayItem(newEntry.physicalSymptoms, item, (items) => setNewEntry({...newEntry, physicalSymptoms: items}))
                )}
                {renderChipSelector(
                  'Emotional Triggers',
                  triggerOptions,
                  newEntry.emotionalTriggers,
                  (item) => toggleArrayItem(newEntry.emotionalTriggers, item, (items) => setNewEntry({...newEntry, emotionalTriggers: items}))
                )}
                {renderChipSelector(
                  'Coping Strategies Used',
                  copingOptions,
                  newEntry.copingStrategies,
                  (item) => toggleArrayItem(newEntry.copingStrategies, item, (items) => setNewEntry({...newEntry, copingStrategies: items}))
                )}
              </Card.Content>
            </Card>
          </ScrollView>
        </View>
      </Modal>

      {/* Entry Detail Modal */}
      {selectedEntry && (
        <Modal
          visible={!!selectedEntry}
          animationType="slide"
          presentationStyle="pageSheet"
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setSelectedEntry(null)}>
                <Text style={styles.modalCancelButton}>Close</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Journal Entry</Text>
              <View style={{ width: 60 }} />
            </View>
            <ScrollView style={styles.modalContent}>
              <Card style={styles.sectionCard}>
                <Card.Content>
                  <Text style={styles.detailDate}>
                    {new Date(selectedEntry.timestamp).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </Text>
                  <Text style={styles.detailTime}>
                    {new Date(selectedEntry.timestamp).toLocaleTimeString()}
                  </Text>
                  
                  {selectedEntry.thoughts && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailLabel}>Thoughts:</Text>
                      <Text style={styles.detailText}>{selectedEntry.thoughts}</Text>
                    </View>
                  )}
                  
                  {selectedEntry.gratitude && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailLabel}>Gratitude:</Text>
                      <Text style={styles.detailText}>{selectedEntry.gratitude}</Text>
                    </View>
                  )}
                  
                  {selectedEntry.challenges && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailLabel}>Challenges:</Text>
                      <Text style={styles.detailText}>{selectedEntry.challenges}</Text>
                    </View>
                  )}
                  
                  {selectedEntry.achievements && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailLabel}>Achievements:</Text>
                      <Text style={styles.detailText}>{selectedEntry.achievements}</Text>
                    </View>
                  )}
                  
                  {selectedEntry.goals && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailLabel}>Goals:</Text>
                      <Text style={styles.detailText}>{selectedEntry.goals}</Text>
                    </View>
                  )}
                </Card.Content>
              </Card>
            </ScrollView>
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#4A90E2',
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
    marginBottom: 16,
  },
  newEntryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 4,
  },
  newEntryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginLeft: 8,
  },
  entriesContainer: {
    flex: 1,
    padding: 16,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyButton: {
    paddingHorizontal: 20,
  },
  entryCard: {
    marginBottom: 16,
    elevation: 4,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  entryDateContainer: {
    flex: 1,
  },
  entryDate: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  entryTime: {
    fontSize: 12,
    color: '#666',
  },
  moodContainer: {
    alignItems: 'center',
  },
  moodEmoji: {
    fontSize: 24,
  },
  moodScore: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  thoughtsContainer: {
    marginBottom: 12,
  },
  thoughtsLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  thoughtsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
    paddingVertical: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  metricItem: {
    alignItems: 'center',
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
  activitiesContainer: {
    marginBottom: 12,
  },
  activitiesLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  activitiesChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  activityChip: {
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#E3F2FD',
  },
  activityChipText: {
    fontSize: 12,
    color: '#4A90E2',
  },
  viewFullButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  viewFullButtonText: {
    fontSize: 14,
    color: '#4A90E2',
    marginRight: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalCancelButton: {
    fontSize: 16,
    color: '#666',
  },
  modalSaveButton: {
    fontSize: 16,
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  modalSaveButtonDisabled: {
    color: '#CCCCCC',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  sectionCard: {
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  sliderContainer: {
    marginBottom: 20,
  },
  sliderLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  textInput: {
    marginBottom: 16,
  },
  chipContainer: {
    marginBottom: 20,
  },
  chipLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 12,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
  },
  chipSelected: {
    backgroundColor: '#4A90E2',
  },
  chipText: {
    fontSize: 12,
  },
  detailDate: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  detailTime: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  detailSection: {
    marginBottom: 20,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default JournalScreen;
