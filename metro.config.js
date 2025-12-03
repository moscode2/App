const { getDefaultConfig } = require('expo/metro-config');

let config = getDefaultConfig(__dirname);

try {
  const { withRorkMetro } = require('@rork-ai/toolkit-sdk/metro');
  config = withRorkMetro(config);
} catch (e) {
  console.warn('Rork Metro not loaded, proceeding with default Metro config.');
}

module.exports = config;
