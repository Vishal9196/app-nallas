// Import gesture-handler with error handling for web compatibility
try {
  require('react-native-gesture-handler');
} catch (e) {
  // Silently fail on web or if not available
  if (process.env.NODE_ENV !== 'production') {
    console.log('Gesture handler not available (this is normal on web)');
  }
}

import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
