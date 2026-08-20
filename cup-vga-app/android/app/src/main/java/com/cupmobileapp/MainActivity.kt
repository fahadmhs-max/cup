package com.cupmobileapp

import android.os.Bundle
import android.os.SystemClock
import android.view.View
import android.view.ViewGroup
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  override fun onCreate(savedInstanceState: Bundle?) {
    // Install the Android 12+ system splash (and its backport) before the RN
    // activity is created, then HOLD it on screen until React Native has
    // actually rendered its first content — not just until the (empty) root
    // view first draws. Without this hold the OS dismisses the splash the
    // instant the empty React root draws, exposing a dark/black gap for the
    // ~second it takes the JS bundle to load and paint the splash screen.
    val splashScreen = installSplashScreen()
    val startedAt = SystemClock.uptimeMillis()
    splashScreen.setKeepOnScreenCondition {
      // Keep the splash until React content is on screen, but never longer than
      // a hard cap so a rendering hiccup can never trap the user on the splash.
      SystemClock.uptimeMillis() - startedAt < SPLASH_MAX_HOLD_MS &&
        !reactContentRendered()
    }
    super.onCreate(savedInstanceState)
  }

  /**
   * True once React Native has mounted real content under the activity's root
   * view (the ReactRootView gains laid-out children only after the JS bundle
   * loads and the first screen renders).
   */
  private fun reactContentRendered(): Boolean {
    val content = findViewById<ViewGroup>(android.R.id.content)
    val reactRoot: View? = content?.getChildAt(0)
    return reactRoot is ViewGroup &&
      reactRoot.childCount > 0 &&
      reactRoot.height > 0
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "CupMobileApp"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  companion object {
    // Safety cap: never keep the native splash longer than this, even if the
    // React content check never passes on some device.
    private const val SPLASH_MAX_HOLD_MS = 2500L
  }
}
