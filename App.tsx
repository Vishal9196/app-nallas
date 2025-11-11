import React, { useEffect, useState } from 'react';
import { StatusBar, StyleSheet, View, Text, ActivityIndicator, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';

// Lazy load screens to avoid early native module access
let DashboardScreen: any;
let ChatbotScreen: any;
let GamesScreen: any;
let MeditationScreen: any;
let JournalScreen: any;
let HealthDataScreen: any;
let SettingsScreen: any;

let Tab: any;
let Stack: any;

const createPlaceholderScreen = (screenName: string, err: unknown) => () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#F5F5F5' }}>
    <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#F44336', marginBottom: 8 }}>
      Failed to load {screenName}
    </Text>
    <Text style={{ fontSize: 14, color: '#666', textAlign: 'center' }}>
      {err instanceof Error ? err.message : 'Unknown error'}
    </Text>
  </View>
);

const loadScreens = async () => {
  try {
    try {
      DashboardScreen = (await import('./src/screens/DashboardScreen')).default;
    } catch (e) {
      console.error('Failed to load DashboardScreen:', e);
      DashboardScreen = createPlaceholderScreen('Dashboard', e);
    }
    try {
      ChatbotScreen = (await import('./src/screens/ChatbotScreen')).default;
    } catch (e) {
      console.error('Failed to load ChatbotScreen:', e);
      ChatbotScreen = createPlaceholderScreen('Chat', e);
    }
    try {
      GamesScreen = (await import('./src/screens/GamesScreen')).default;
    } catch (e) {
      console.error('Failed to load GamesScreen:', e);
      GamesScreen = createPlaceholderScreen('Games', e);
    }
    try {
      MeditationScreen = (await import('./src/screens/MeditationScreen')).default;
    } catch (e) {
      console.error('Failed to load MeditationScreen:', e);
      MeditationScreen = createPlaceholderScreen('Meditation', e);
    }
    try {
      JournalScreen = (await import('./src/screens/JournalScreen')).default;
    } catch (e) {
      console.error('Failed to load JournalScreen:', e);
      JournalScreen = createPlaceholderScreen('Journal', e);
    }
    try {
      HealthDataScreen = (await import('./src/screens/HealthDataScreen')).default;
    } catch (e) {
      console.error('Failed to load HealthDataScreen:', e);
      HealthDataScreen = createPlaceholderScreen('HealthData', e);
    }
    try {
      SettingsScreen = (await import('./src/screens/SettingsScreen')).default;
    } catch (e) {
      console.error('Failed to load SettingsScreen:', e);
      SettingsScreen = createPlaceholderScreen('Settings', e);
    }
    
    Tab = createBottomTabNavigator();
    Stack = createStackNavigator();
    
    return true;
  } catch (error) {
    console.error('Failed to load screens:', error);
    return false;
  }
};

const TabNavigator = () => {
  if (!Tab || !DashboardScreen || !ChatbotScreen || !GamesScreen || !MeditationScreen || !JournalScreen) {
    return null;
  }
  
  return (
    <Tab.Navigator
      screenOptions={({ route }: any) => ({
        tabBarShowLabel: false,
        tabBarIcon: ({ focused, color, size }: any) => {
          const iconMap: Record<string, string> = {
            Dashboard: 'dashboard',
            Chat: 'chat',
            Games: 'games',
            Meditation: 'self-improvement',
            Journal: 'book',
          };
          const activeColorMap: Record<string, string> = {
            Dashboard: '#4A90E2',
            Chat: '#7B1FA2',
            Games: '#F57C00',
            Meditation: '#43A047',
            Journal: '#1976D2',
          };
          const iconName = iconMap[route.name] || 'help';
          const activeColor = activeColorMap[route.name] || '#4A90E2';
          const finalColor = focused ? '#FFFFFF' : '#9E9E9E';
          const finalSize = focused ? Math.min(28, size + 2) : size;
          return (
            <View style={{
              padding: 8,
              borderRadius: 16,
              backgroundColor: focused ? activeColor : 'transparent',
            }}>
              <MaterialIcons name={iconName as any} size={finalSize} color={finalColor} />
            </View>
          );
        },
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#9E9E9E',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          height: 70,
          paddingBottom: 12,
          paddingTop: 10,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        headerStyle: { 
          backgroundColor: '#4A90E2',
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: 'bold', fontSize: 20 },
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen 
        name="Chat" 
        component={ChatbotScreen}
        options={{ title: 'MindfulBot' }}
      />
      <Tab.Screen 
        name="Games" 
        component={GamesScreen}
        options={{ title: 'Games' }}
      />
      <Tab.Screen 
        name="Meditation" 
        component={MeditationScreen}
        options={{ title: 'Meditation' }}
      />
      <Tab.Screen 
        name="Journal" 
        component={JournalScreen}
        options={{ title: 'Journal' }}
      />
    </Tab.Navigator>
  );
};

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Something went wrong</Text>
          <Text style={styles.errorDetails}>{this.state.error?.message}</Text>
        </View>
      );
    }

    return this.props.children;
  }
}

const App = () => {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [screensLoaded, setScreensLoaded] = useState(false);

  useEffect(() => {
    const initApp = async () => {
      try {
        // Small delay to ensure native bridge is ready
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Load screens dynamically
        const loaded = await loadScreens();
        if (!loaded) {
          throw new Error('Failed to load screens');
        }
        
        setScreensLoaded(true);
        
        // Initialize services (non-blocking)
        setTimeout(async () => {
          try {
            const { HealthDataService } = await import('./src/services/HealthDataService');
            const { JournalService } = await import('./src/services/JournalService');
            const { MLService } = await import('./src/services/MLService');
            const { ChatbotService } = await import('./src/services/ChatbotService');
            
            await Promise.allSettled([
              HealthDataService.initialize().catch(e => console.warn('HealthDataService init failed:', e)),
              JournalService.initialize().catch(e => console.warn('JournalService init failed:', e)),
              MLService.initialize().catch(e => console.warn('MLService init failed:', e)),
              ChatbotService.initialize().catch(e => console.warn('ChatbotService init failed:', e)),
            ]);
          } catch (e) {
            console.warn('Service initialization error:', e);
          }
        }, 100);
        
        setReady(true);
      } catch (e: any) {
        console.error('Initialization error:', e);
        setError(e?.message || 'Failed to initialize app');
        setReady(true);
      }
    };
    
    initApp();
  }, []);

  if (!ready) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFFFFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Initialization Error</Text>
        <Text style={styles.errorDetails}>{error}</Text>
      </View>
    );
  }

  if (!screensLoaded || !Tab || !Stack) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFFFFF" />
        <Text style={styles.loadingText}>Loading modules...</Text>
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <PaperProvider>
        <NavigationContainer>
          {Platform.OS !== 'web' && <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />}
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="HealthData" component={HealthDataScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </PaperProvider>
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#4A90E2',
  },
  loadingText: {
    color: '#FFF',
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F44336',
    marginBottom: 10,
  },
  errorDetails: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default App;
