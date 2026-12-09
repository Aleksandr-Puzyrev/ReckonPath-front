import type { MatchResultView } from "@entities/match";
import { Text } from "@shared/ui/text";

import { styles } from "./arena-result-styles";

interface IResultTitle {
  outcome: MatchResultView["outcome"];
  title: string;
}

const ResultTitle = ({ outcome, title }: IResultTitle) => {
  styles.useVariants({ outcome });

  return (
    <Text
      variant="display.xl"
      accessibilityRole="header"
      numberOfLines={1}
      adjustsFontSizeToFit
      style={styles.title}
    >
      {title}
    </Text>
  );
};

export default ResultTitle;
