import AVFAudio
import ExpoModulesCore

public final class MediaPlaybackStateModule: Module {
  public func definition() -> ModuleDefinition {
    Name("MediaPlaybackState")

    Function("isOtherMediaPlaying") {
      AVAudioSession.sharedInstance().isOtherAudioPlaying
    }
  }
}
