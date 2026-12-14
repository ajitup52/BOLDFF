import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.coincash.rewards',
  appName: 'Coin Cash',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#f6effe',
    allowMixedContent: false,
  },
};

export default config;
