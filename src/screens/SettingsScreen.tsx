import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Text, Dimensions } from 'react-native';
import { Card, Title, TextInput, Button, Switch, Divider } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ChatbotService } from '../services/ChatbotService';

const SettingsScreen: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [proactive, setProactive] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      let k = await AsyncStorage.getItem('openai_api_key');
      // If no key, use default key
      if (!k) {
        const defaultKey = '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';
        k = defaultKey;
        await AsyncStorage.setItem('openai_api_key', defaultKey);
      }
      setApiKey(k);
      const p = await AsyncStorage.getItem('proactive_messages');
      if (p) setProactive(p === 'true');
      const n = await AsyncStorage.getItem('notifications_enabled');
      if (n) setNotifications(n === 'true');
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const saveApiKey = async () => {
    if (!apiKey.trim()) {
      Alert.alert('Error', 'Please enter your OpenAI API key');
      return;
    }

    setLoading(true);
    try {
      await AsyncStorage.setItem('openai_api_key', apiKey.trim());
      await ChatbotService.setApiKey(apiKey.trim());
      Alert.alert('Success', 'OpenAI API key saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save API key. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleProactive = async (v: boolean) => {
    setProactive(v);
    await AsyncStorage.setItem('proactive_messages', v ? 'true' : 'false');
  };

  const toggleNotifications = async (v: boolean) => {
    setNotifications(v);
    await AsyncStorage.setItem('notifications_enabled', v ? 'true' : 'false');
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#4A90E2', '#357ABD']}
        style={styles.header}
      >
        <Animatable.View animation="fadeInDown" duration={1000}>
          <MaterialIcons name="settings" size={32} color="#FFFFFF" />
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSubtitle}>Customize your experience</Text>
        </Animatable.View>
      </LinearGradient>

      {/* AI Settings */}
      <Animatable.View animation="fadeInUp" duration={800} delay={200}>
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <MaterialIcons name="psychology" size={24} color="#4A90E2" />
              <Title style={styles.cardTitle}>AI Configuration</Title>
            </View>
            <Divider style={styles.divider} />
            
            <Text style={styles.description}>
              Enter your OpenAI API key to enable AI-powered features. Your key is stored securely on your device.
            </Text>
            
            <TextInput
              label="OpenAI API Key"
              value={apiKey}
              onChangeText={setApiKey}
              secureTextEntry
              autoCapitalize="none"
              mode="outlined"
              style={styles.input}
              placeholder="sk-..."
              left={<TextInput.Icon icon="key" />}
            />
            
            <Button 
              mode="contained" 
              onPress={saveApiKey}
              loading={loading}
              disabled={loading}
              style={styles.saveButton}
              icon="content-save"
            >
              Save API Key
            </Button>
            
            <View style={styles.infoBox}>
              <MaterialIcons name="info" size={20} color="#4A90E2" />
              <Text style={styles.infoText}>
                Get your API key from platform.openai.com. The chatbot will use mock responses if no key is provided.
              </Text>
            </View>
          </Card.Content>
        </Card>
      </Animatable.View>

      {/* Notification Settings */}
      <Animatable.View animation="fadeInUp" duration={800} delay={400}>
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <MaterialIcons name="notifications" size={24} color="#4A90E2" />
              <Title style={styles.cardTitle}>Notifications</Title>
            </View>
            <Divider style={styles.divider} />
            
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Proactive Suggestions</Text>
                <Text style={styles.settingDescription}>
                  Receive AI-powered suggestions based on your health data
                </Text>
              </View>
              <Switch 
                value={proactive} 
                onValueChange={toggleProactive}
                color="#4A90E2"
              />
            </View>
            
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Push Notifications</Text>
                <Text style={styles.settingDescription}>
                  Get reminders and updates about your wellness journey
                </Text>
              </View>
              <Switch 
                value={notifications} 
                onValueChange={toggleNotifications}
                color="#4A90E2"
              />
            </View>
          </Card.Content>
        </Card>
      </Animatable.View>

      {/* App Info */}
      <Animatable.View animation="fadeInUp" duration={800} delay={600}>
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <MaterialIcons name="info" size={24} color="#4A90E2" />
              <Title style={styles.cardTitle}>About</Title>
            </View>
            <Divider style={styles.divider} />
            
            <View style={styles.infoSection}>
              <Text style={styles.appName}>Mindful Companion</Text>
              <Text style={styles.appVersion}>Version 1.0.0</Text>
              <Text style={styles.appDescription}>
                Your personal mental health companion powered by AI. Track your wellness, 
                journal your thoughts, and get personalized support.
              </Text>
            </View>
          </Card.Content>
        </Card>
      </Animatable.View>

      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 24,
    paddingTop: 40,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 12,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#E3F2FD',
  },
  card: {
    margin: 16,
    marginTop: 0,
    elevation: 4,
    borderRadius: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  divider: {
    marginVertical: 16,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  saveButton: {
    marginTop: 8,
    borderRadius: 8,
    paddingVertical: 4,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: '#1976D2',
    marginLeft: 8,
    lineHeight: 18,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  infoSection: {
    alignItems: 'center',
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  appDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomSpacing: {
    height: 20,
  },
});

export default SettingsScreen;
