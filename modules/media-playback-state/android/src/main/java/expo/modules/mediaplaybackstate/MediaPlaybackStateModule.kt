package expo.modules.mediaplaybackstate

import android.media.AudioManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class MediaPlaybackStateModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("MediaPlaybackState")

    Function("isOtherMediaPlaying") {
      appContext.reactContext?.getSystemService(AudioManager::class.java)?.isMusicActive ?: false
    }
  }
}
