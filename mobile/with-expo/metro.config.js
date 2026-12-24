const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const EMPTY_MODULES = new Set(['eventsource', 'libsodium-wrappers-sumo']);

config.resolver.extraNodeModules = {
  crypto: require.resolve('react-native-quick-crypto'),
  buffer: require.resolve('@craftzdog/react-native-buffer'),
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (EMPTY_MODULES.has(moduleName)) {
    return { type: 'empty' };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
