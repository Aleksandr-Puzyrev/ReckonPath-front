import { useTranslation } from "react-i18next";
import { useUnistyles } from "react-native-unistyles";

import { msLeft, useServerNow } from "@entities/match";
import { Text } from "@shared/ui/text";
import { TimerRing } from "@shared/ui/timer-ring";

interface IPrepareRing {
  deadline: string;
  totalSeconds: number;
}

const MS_PER_SECOND = 1000;

// The countdown lives here, so its ticks redraw the ring and not the map choice (отсчёт живёт здесь, поэтому его тики перерисовывают кольцо, а не выбор карты).
const PrepareRing = ({ deadline, totalSeconds }: IPrepareRing) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const now = useServerNow();
  const left = msLeft(deadline, now);
  const seconds = Math.ceil(left / MS_PER_SECOND);
  const share = totalSeconds > 0 ? Math.min(1, left / (totalSeconds * MS_PER_SECOND)) : 0;

  return (
    <TimerRing share={share} color={theme.colors.player.me}>
      <Text
        variant="number.counter"
        testID="prepare-timer"
        accessibilityLabel={t("prepare.timer", { seconds })}
        accessibilityLiveRegion="polite"
      >
        {seconds}
      </Text>
    </TimerRing>
  );
};

export default PrepareRing;
