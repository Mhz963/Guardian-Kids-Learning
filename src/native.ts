import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'

/** Inside the Android app: the phone's back button goes to the previous screen, and closes the app only
 *  from the first screen. Does nothing on the website. */
export function setupNative() {
  if (!Capacitor.isNativePlatform()) return
  App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack && window.history.length > 1) window.history.back()
    else App.exitApp()
  })
}
