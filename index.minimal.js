// Ultra-minimal entry point to avoid PlatformConstants error
// CRITICAL: Register HMRClient FIRST using bridgeless mode method

// Register HMRClient for bridgeless mode (which Expo Go uses)
if (typeof global !== 'undefined') {
  const HMRClientStub = {
    setup: function() {
      return true;
    },
    enable: function() {
      return true;
    },
    disable: function() {
      return true;
    },
  };
  
  // Try bridgeless mode registration first
  try {
    if (typeof global.RN$registerCallableModule === 'function') {
      global.RN$registerCallableModule('HMRClient', () => HMRClientStub);
    }
  } catch (e) {
    // Ignore
  }
  
  // Also try traditional bridge registration
  try {
    if (global.__fbBatchedBridge && global.__fbBatchedBridge.registerCallableModule) {
      global.__fbBatchedBridge.registerCallableModule('HMRClient', HMRClientStub);
    }
  } catch (e) {
    // Ignore
  }
  
  // Set on global for direct access
  global.HMRClient = HMRClientStub;
  global.__DEV__ = false;
  
  // Disable Fast Refresh
  if (global.__METRO__) {
    global.__METRO__.HMR = false;
  }
}

// Don't import anything that uses native modules yet
let registerRootComponent: any;

const init = async () => {
  try {
    // Wait for native bridge
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Now import expo
    const expo = await import('expo');
    registerRootComponent = expo.registerRootComponent;
    
    // Import gesture handler after expo
    await import('react-native-gesture-handler');
    
    // Wait a bit more
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Now load the app
    const App = (await import('./App')).default;
    registerRootComponent(App);
  } catch (error) {
    console.error('Failed to initialize:', error);
  }
};

init();

