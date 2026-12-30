import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.maharavidigisolutions.admin',
  appName: 'Maharavi Admin',
  webDir: 'dist-admin',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#0a0e1a',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showDuration: 0,
      fullscreen: false,
      useDialog: false,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#0a0e1a',
      overlaysWebView: false,
    },
  },
};

export default config;
