import type { CapacitorConfig } from '@capacitor/cli'

// The Android (and later iOS) app: the whole web build ships inside the app, so it works fully offline.
const config: CapacitorConfig = {
  appId: 'com.cssguardianangel.kids',
  appName: 'Guardian Kids',
  webDir: 'dist',
  backgroundColor: '#FFF8EC',
  android: {
    // no stray links or debugging in the store build
    webContentsDebuggingEnabled: false,
    allowMixedContent: false,
  },
  plugins: {
    // edge to edge: the page gets --safe-area-inset-* CSS variables and keeps its bars clear of the phone's own
    SystemBars: { insetsHandling: 'css', initialViewportFitValueHint: 'cover', style: 'LIGHT' },
  },
}

export default config
