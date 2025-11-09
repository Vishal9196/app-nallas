// Minimal test app - Dynamically import react-native to avoid PlatformConstants error
import React, { useEffect, useState } from 'react';

const App = () => {
  const [ready, setReady] = useState(false);
  const [RNComponents, setRNComponents] = useState<any>(null);

  useEffect(() => {
    // Dynamically import react-native AFTER bridge is ready
    const loadRN = async () => {
      try {
        // Wait a bit for bridge
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Now import react-native
        const RN = await import('react-native');
        setRNComponents({
          View: RN.View,
          Text: RN.Text,
          StyleSheet: RN.StyleSheet,
        });
        setReady(true);
      } catch (e) {
        console.error('Failed to load RN:', e);
      }
    };
    
    loadRN();
  }, []);

  if (!ready || !RNComponents) {
    // Return null or a simple div-like structure
    return null;
  }

  const { View, Text, StyleSheet } = RNComponents;
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#4A90E2',
      padding: 20,
    },
    text: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#FFFFFF',
      marginBottom: 20,
      textAlign: 'center',
    },
    subtext: {
      fontSize: 16,
      color: '#E3F2FD',
      textAlign: 'center',
      lineHeight: 24,
    },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.text}>✅ App is Working!</Text>
      <Text style={styles.subtext}>
        If you see this, the TurboModuleRegistry error is fixed!
        {'\n\n'}React Native loaded dynamically after bridge was ready.
        {'\n\n'}We can now add features back one by one.
      </Text>
    </View>
  );
};

export default App;

