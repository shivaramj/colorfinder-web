const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const repoAndroidRoot = path.resolve(__dirname, '../../colorfinder2');
const localAndroidRoot = 'C:\\Users\\Shivaram\\Downloads\\app\\shiva app\\shiva app\\colorfinder2\\colorfinder2';
const resolvedAndroidRoot = fs.existsSync(repoAndroidRoot) ? repoAndroidRoot : localAndroidRoot;
const repoApkPath = path.join(repoAndroidRoot, 'app/build/outputs/apk/debug/app-debug.apk');
const localApkPath = path.join(localAndroidRoot, 'app/build/outputs/apk/debug/app-debug.apk');

const config = {
  webBaseUrl: process.env.WEB_BASE_URL || 'http://127.0.0.1:5173',
  apiBaseUrl: process.env.API_BASE_URL || 'http://127.0.0.1:8088',
  mlApiBaseUrl: process.env.ML_API_BASE_URL || 'http://127.0.0.1:8000',
  androidAppPath: process.env.ANDROID_APP_PATH || (fs.existsSync(repoApkPath) ? repoApkPath : localApkPath),
  androidPackage: process.env.ANDROID_PACKAGE || 'com.example.colorfinder2',
  androidActivity: process.env.ANDROID_ACTIVITY || '.SplashActivity',
  appiumServerUrl: process.env.APPIUM_SERVER_URL || 'http://127.0.0.1:4723',
  androidDeviceName: process.env.ANDROID_DEVICE_NAME || '00116648X000117',
  androidPlatformVersion: process.env.ANDROID_PLATFORM_VERSION || '16',
  testUser: {
    email: process.env.TEST_USER_EMAIL || 'lex@gmail.com',
    password: process.env.TEST_USER_PASSWORD || 'lex123',
    name: 'Lex',
  },
  testAdmin: {
    email: process.env.TEST_ADMIN_EMAIL || 'admin_test@colorfinder.local',
    password: process.env.TEST_ADMIN_PASSWORD || 'AdminTest!2026',
    name: 'Admin Test',
  },
  db: {
    host: process.env.TEST_DB_HOST || '127.0.0.1',
    port: Number(process.env.TEST_DB_PORT || 3306),
    database: process.env.TEST_DB_NAME || 'colorfinder_test',
    user: process.env.TEST_DB_USER || 'root',
    password: process.env.TEST_DB_PASSWORD || '',
  },
  timeout: Number(process.env.TEST_TIMEOUT || 30000),
  browser: process.env.BROWSER || 'edge',
  headless: String(process.env.HEADLESS || 'true').toLowerCase() === 'true',
  paths: {
    root: path.resolve(__dirname, '..'),
    webRoot: path.resolve(__dirname, '../..'),
    androidRoot: resolvedAndroidRoot,
    phpBackendSrc: fs.existsSync('C:\\xampp\\htdocs\\colorfinder2')
      ? 'C:\\xampp\\htdocs\\colorfinder2'
      : path.resolve(__dirname, '../../php-backend'),
    phpBackendIsolated: path.resolve(__dirname, '../.tmp_php_backend'),
    reports: path.resolve(__dirname, '../reports'),
    screenshotsWeb: path.resolve(__dirname, '../reports/screenshots/web'),
    screenshotsAndroid: path.resolve(__dirname, '../reports/screenshots/android'),
    fixtures: path.resolve(__dirname, '../fixtures'),
  },
};

function assertIsolatedTestEnvironment() {
  if (config.db.database === 'colorfinder') {
    throw new Error('SAFETY BLOCK: Refusing to run tests against production database "colorfinder". Use "colorfinder_test".');
  }
  const prodHosts = ['colorfinder.com', 'api.colorfinder.com'];
  if (prodHosts.some((h) => config.webBaseUrl.includes(h) || config.apiBaseUrl.includes(h))) {
    throw new Error('SAFETY BLOCK: Refusing to run tests against production URLs.');
  }
}

module.exports = { config, assertIsolatedTestEnvironment };
