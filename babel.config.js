module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo (SDK 54+) otomatis menambahkan plugin react-native-worklets
    // untuk Reanimated 4 — jangan ditambahkan dua kali.
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
