const expoConfig = require('./app.json').expo;

module.exports = ({ config }) => {
  const apiUrl = (process.env.EXPO_PUBLIC_API_URL || '').trim();
  const plugins = (expoConfig.plugins || []).filter(
    plugin => plugin !== 'expo-build-properties',
  );

  if (/^http:\/\//i.test(apiUrl)) {
    plugins.push([
      'expo-build-properties',
      {
        android: {
          usesCleartextTraffic: true,
        },
      },
    ]);
  }

  return {
    ...config,
    ...expoConfig,
    plugins,
  };
};