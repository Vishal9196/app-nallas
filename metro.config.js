// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Web-specific configuration
config.resolver.platforms = ['web', 'native', 'ios', 'android'];

module.exports = config;

