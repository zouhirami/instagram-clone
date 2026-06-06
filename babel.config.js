module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          alias: {
            '@config': './src/config',
            '@navigation': './src/navigation',
            '@screens': './src/screens',
            '@components': './src/components',
            '@hooks': './src/hooks',
            '@context': './src/context',
            '@services': './src/services',
            '@utils': './src/utils',
            '@assets': './src/assets'
          }
        }
      ]
    ]
  };
};
