// HMRClient stub - must use CommonJS for React Native
module.exports = {
  setup: function() {
    try {
      // Try to register as callable module if possible
      if (typeof global.__fbBatchedBridge !== 'undefined' && global.__fbBatchedBridge.registerCallableModule) {
        global.__fbBatchedBridge.registerCallableModule('HMRClient', this);
      }
    } catch (e) {
      // Ignore registration errors
    }
  },
  enable: function() {},
  disable: function() {},
  registerCallableModule: function(name, module) {
    try {
      if (typeof global.__fbBatchedBridge !== 'undefined' && global.__fbBatchedBridge.registerCallableModule) {
        global.__fbBatchedBridge.registerCallableModule(name, module);
      }
    } catch (e) {
      // Ignore
    }
  },
};

