import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";

import { useIsOnline } from "@shared/api";
import { formatNumber } from "@shared/lib";
import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";

import { styles } from "./profile-statistics-styles";

export interface Metric {
  label: string;
  value: number | string | null | undefined;
}

export interface ChartPoint {
  label: string;
  value: number | null;
}

interface IStatisticsContent {
  summary: readonly Metric[];
  details: readonly Metric[];
  chartTitle: string;
  chart: readonly ChartPoint[];
  chartStatus?: ReactNode;
  note?: string | undefined;
}

export const StatisticsStatus = ({ pending, retry }: { pending: boolean; retry: () => void }) => {
  const { t } = useTranslation();
  const online = useIsOnline();
  if (!online) return <Text variant="body.m">{t("common.offline")}</Text>;
  if (pending) return <ActivityIndicator accessibilityLabel={t("profile.stats.title")} />;
  return (
    <View style={styles.panel}>
      <Text variant="body.m">{t("errors.generic")}</Text>
      <Button label={t("common.retry")} onPress={retry} />
    </View>
  );
};

const StatisticsContent = ({
  summary,
  details,
  chartTitle,
  chart,
  chartStatus,
  note,
}: IStatisticsContent) => {
  const { t, i18n } = useTranslation();
  const format = (value: Metric["value"]) => {
    if (value === undefined || value === null) return t("profile.stats.none");
    return typeof value === "number" ? formatNumber(value, i18n.language) : value;
  };
  const maximum = Math.max(1, ...chart.map(({ value }) => value ?? 0));
  const renderCard = ({ label, value }: Metric) => (
    <View key={label} style={styles.card}>
      <Text variant="caption" style={styles.secondary}>
        {label}
      </Text>
      <Text variant="title.l" numberOfLines={1} adjustsFontSizeToFit>
        {format(value)}
      </Text>
    </View>
  );
  return (
    <>
      <View style={styles.row}>{summary.slice(0, 2).map(renderCard)}</View>
      <View style={styles.row}>{summary.slice(2).map(renderCard)}</View>
      <View style={styles.panel}>
        <Text variant="title.s" accessibilityRole="header">
          {chartTitle}
        </Text>
        {chartStatus ??
          (chart.some(({ value }) => value !== null) ? (
            <View style={styles.chartRow}>
              {chart.map(({ label, value }) => (
                <View
                  key={label}
                  style={styles.column}
                  accessible
                  accessibilityLabel={`${label} · ${format(value)}`}
                >
                  <Text variant="caption" numberOfLines={1} adjustsFontSizeToFit>
                    {format(value)}
                  </Text>
                  <View style={styles.track}>
                    {value === null ? null : (
                      <View style={[styles.bar, { height: `${(value / maximum) * 100}%` }]} />
                    )}
                  </View>
                  <Text variant="caption" style={styles.secondary}>
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text variant="body.s" style={styles.secondary}>
              {t("profile.statistics.empty")}
            </Text>
          ))}
      </View>
      <View style={styles.panel}>
        {details.map(({ label, value }) => (
          <View key={label} style={styles.value}>
            <Text variant="body.s" style={styles.secondary}>
              {label}
            </Text>
            <Text variant="body.s">{format(value)}</Text>
          </View>
        ))}
        {note === undefined ? null : (
          <Text variant="caption" style={styles.secondary}>
            {note}
          </Text>
        )}
      </View>
    </>
  );
};

export default StatisticsContent;
