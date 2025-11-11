module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Reanimated plugin - works on web with Expo
      'react-native-reanimated/plugin',
    ],
  };
};

