import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { api } from "../src/api/client";
import type { ForecastDay, Lake } from "../src/types/api";
import { StateMessage } from "./StateMessage";

type Props = {
  lake: Lake | null;
  visible: boolean;
  onClose: () => void;
};

export function LakeDetailModal({ lake, visible, onClose }: Props) {
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!visible || !lake) return;

    async function loadForecast() {
      setLoading(true);
      setError("");
      try {
        const response = await api.getLakeForecast(lake!.id);
        setForecast(response.forecast);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load forecast");
      } finally {
        setLoading(false);
      }
    }

    void loadForecast();
  }, [lake, visible]);

  const topSpecies = useMemo(() => {
    const firstDay = forecast[0];
    return firstDay ? [...firstDay.fishActivity].sort((a, b) => b.activityIndex - a.activityIndex)[0] : undefined;
  }, [forecast]);

  return (
    <Modal animationType="slide" visible={visible} presentationStyle="pageSheet" onRequestClose={onClose}>
      <View className="flex-1 bg-mist">
        <View className="bg-river px-5 pb-5 pt-16">
          <View className="flex-row items-start justify-between gap-4">
            <View className="flex-1">
              <Text className="text-sm font-bold uppercase text-teal-100">{lake?.region?.nameKa ?? "Georgia"}</Text>
              <Text className="mt-2 text-3xl font-extrabold leading-9 text-white">{lake?.nameKa}</Text>
              <Text className="mt-1 text-base font-semibold text-teal-50">{lake?.name}</Text>
            </View>
            <Pressable onPress={onClose} className="h-10 w-10 items-center justify-center rounded-full bg-white/15">
              <Ionicons name="close" size={22} color="white" />
            </Pressable>
          </View>
          <Text className="mt-4 text-sm leading-5 text-teal-50">{lake?.description}</Text>
          {topSpecies ? (
            <View className="mt-4 rounded-2xl bg-white p-4">
              <Text className="text-xs font-extrabold uppercase text-river">Best right now</Text>
              <Text className="mt-1 text-base font-extrabold text-ink">
                {topSpecies.nameKa} / {topSpecies.name} · {topSpecies.activityIndex}%
              </Text>
            </View>
          ) : null}
        </View>

        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#0f766e" />
          </View>
        ) : error ? (
          <StateMessage icon="cloud-offline-outline" title="Forecast unavailable" message={error} />
        ) : (
          <ScrollView className="flex-1" contentContainerClassName="gap-4 p-5 pb-10">
            {forecast.map((day) => (
              <View key={day.date} className="rounded-2xl border border-teal-100 bg-white p-4 shadow-sm">
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-lg font-extrabold text-ink">{formatDate(day.date)}</Text>
                    <Text className="mt-1 text-xs font-semibold text-slate-500">Moon illumination {day.moon.illumination}%</Text>
                  </View>
                  <Text className="rounded-full bg-mist px-3 py-1 text-xs font-bold text-river">{day.moon.phase}</Text>
                </View>

                <View className="mt-4 flex-row gap-2">
                  <Metric icon="thermometer" label="Temp" value={`${day.temperatureC}°C`} />
                  <Metric icon="speedometer" label="Pressure" value={`${day.pressureHpa} hPa`} />
                  <Metric icon="flag" label="Wind" value={`${day.windSpeedKmh} km/h`} />
                </View>

                <View className="mt-4 rounded-2xl bg-slate-50 p-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-sm font-semibold text-slate-700">Pressure trend</Text>
                    <Text className="text-sm font-extrabold text-ink">{day.pressureTrendHpa > 0 ? "+" : ""}{day.pressureTrendHpa} hPa</Text>
                  </View>
                  <View className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                    <View
                      className="h-2 rounded-full bg-clay"
                      style={{ width: `${Math.min(100, Math.max(10, 50 + day.pressureTrendHpa * 7))}%` }}
                    />
                  </View>
                </View>

                <View className="mt-4 gap-3">
                  {day.fishActivity.map((activity) => (
                    <View key={activity.speciesId}>
                      <View className="flex-row items-center justify-between">
                        <Text className="text-sm font-semibold text-ink">
                          {activity.nameKa} / {activity.name}
                        </Text>
                        <Text className="text-sm font-extrabold text-river">{activity.activityIndex}%</Text>
                      </View>
                      <View className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
                        <View className="h-2 rounded-full bg-river" style={{ width: `${activity.activityIndex}%` }} />
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

function Metric({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View className="flex-1 rounded-2xl bg-slate-50 p-3">
      <Ionicons name={icon} size={18} color="#0f766e" />
      <Text className="mt-2 text-xs font-semibold text-slate-500">{label}</Text>
      <Text className="mt-1 text-sm font-extrabold text-ink">{value}</Text>
    </View>
  );
}

function formatDate(dateIso: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", weekday: "short" }).format(new Date(`${dateIso}T12:00:00Z`));
}
