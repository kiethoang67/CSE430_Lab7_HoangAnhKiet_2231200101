const android = require('@react-native-community/cli-platform-android');
const ios = require('@react-native-community/cli-platform-ios');
const { startCommand, bundleCommand } = require('@react-native/community-cli-plugin');

module.exports = {
  commands: [
    startCommand,
    bundleCommand,
    ...android.commands,
    ...ios.commands,
  ],
  platforms: {
    android: {
      projectConfig: android.projectConfig,
      dependencyConfig: android.dependencyConfig,
    },
    ios: {
      projectConfig: ios.projectConfig,
      dependencyConfig: ios.dependencyConfig,
    },
  },
};
