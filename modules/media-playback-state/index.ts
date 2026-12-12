import { requireOptionalNativeModule } from "expo";

interface MediaPlaybackStateModule {
  isOtherMediaPlaying: () => boolean;
}

export const isOtherMediaPlaying = () =>
  requireOptionalNativeModule<MediaPlaybackStateModule>(
    "MediaPlaybackState",
  )?.isOtherMediaPlaying() ?? false;
