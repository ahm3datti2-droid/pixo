import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'store.pixoeg.app',
  appName: 'Pixo',
  webDir: 'public',
  // Native shell around the LIVE site — always current, no bundled web copy.
  // Opens straight on the admin login.
  server: {
    url: 'https://www.pixoeg.store/admin'
  }
};

export default config;
