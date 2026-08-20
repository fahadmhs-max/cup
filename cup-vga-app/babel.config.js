module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    'react-native-worklets-core/plugin',
    'react-native-worklets/plugin',
    '@babel/plugin-transform-export-namespace-from',
  ],
};
