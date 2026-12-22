require('dotenv').config();

exports.config = {
  runner: 'local',
  hostname: '127.0.0.1',
  port: 4723,
  path: '/',
  specs: ['./tests/android/**/*.test.js'],
  maxInstances: 1,
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_DEVICE_NAME || '00116648X000117',
      'appium:platformVersion': process.env.ANDROID_PLATFORM_VERSION || '16',
      'appium:app': process.env.ANDROID_APP_PATH,
      'appium:appPackage': process.env.ANDROID_PACKAGE || 'com.example.colorfinder2',
      'appium:appActivity': process.env.ANDROID_ACTIVITY || '.SplashActivity',
      'appium:noReset': false,
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 120,
    },
  ],
  logLevel: 'warn',
  waitforTimeout: 10000,
  connectionRetryTimeout: 60000,
  connectionRetryCount: 2,
  framework: 'mocha',
  mochaOpts: {
    ui: 'bdd',
    timeout: 120000,
  },
};
