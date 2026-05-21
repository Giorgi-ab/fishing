import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { api } from "../src/api/client";
import { useAuth } from "../src/context/AuthContext";
import type { SmartSearchResult } from "../src/types/api";

type Props = {
  onSelectLake: (lakeId: string) => void;
};

export function SmartSearch({ onSelectLake }: Props) {
  const { token } = useAuth();
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<SmartSearchResult[]>([]);

  async function runSearch() {
    if (!token) {
      setError("Please log in again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        setError("Location permission is required for distance-sorted recommendations.");
        return;
      }

      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const response = await api.smartSearch({
        token,
        date: toIsoDate(date),
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      });
      setResults(response.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Smart Search failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View className="border-t border-teal-50 bg-white px-4 pb-4 pt-3">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-base font-extrabold text-ink">Smart Search</Text>
          <Text className="mt-1 text-xs leading-4 text-slate-500">Uses date, location, weather, and fish activity.</Text>
        </View>
        <Pressable onPress={() => setShowPicker(true)} className="flex-row items-center gap-2 rounded-xl bg-mist px-3 py-2">
          <Ionicons name="calendar" size={18} color="#0f766e" />
          <Text className="font-semibold text-river">{toIsoDate(date)}</Text>
        </Pressable>
      </View>

      {showPicker ? (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          onChange={(_, selectedDate) => {
            if (Platform.OS !== "ios") setShowPicker(false);
            if (selectedDate) setDate(selectedDate);
          }}
        />
      ) : null}

      <Pressable
        onPress={runSearch}
        disabled={loading}
        className={`mt-3 h-12 flex-row items-center justify-center gap-2 rounded-xl ${loading ? "bg-teal-700" : "bg-river"}`}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <>
            <Ionicons name="navigate" size={17} color="white" />
            <Text className="font-bold text-white">Find nearby best spots</Text>
          </>
        )}
      </Pressable>

      {error ? <Text className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</Text> : null}

      {results.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4">
          <View className="flex-row gap-3">
            {results.slice(0, 8).map((result) => (
              <Pressable
                key={result.lake.id}
                onPress={() => onSelectLake(result.lake.id)}
                className="w-64 rounded-2xl border border-teal-100 bg-mist p-3"
              >
                <View className="flex-row items-center justify-between">
                  <Text className="max-w-[150px] text-base font-extrabold text-ink">{result.lake.nameKa}</Text>
                  <View className="rounded-full bg-white px-2 py-1">
                    <Text className="text-xs font-bold text-river">{result.distanceKm} km</Text>
                  </View>
                </View>
                <Text className="mt-1 text-xs font-semibold text-slate-600">{result.lake.name}</Text>
                <Text className="mt-3 text-sm font-semibold text-slate-700">
                  Best: {result.bestSpecies?.nameKa ?? "N/A"} · {result.bestSpecies?.activityIndex ?? result.averageActivity}%
                </Text>
                <Text className="mt-1 text-xs text-slate-500">
                  {result.weather.temperatureC}°C · {result.weather.pressureHpa} hPa · {result.weather.moon.phase}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      ) : null}
    </View>
  );
}

function toIsoDate(date: Date) {
  const copy = new Date(date);
  copy.setMinutes(copy.getMinutes() - copy.getTimezoneOffset());
  return copy.toISOString().slice(0, 10);
}
