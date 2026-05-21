import { forwardRef, useImperativeHandle } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { StateMessage } from "./StateMessage";
import type { LakeMapHandle, LakeMapProps } from "./LakeMap.types";

export const LakeMap = forwardRef<LakeMapHandle, LakeMapProps>(function LakeMap(
  { lakes, selectedLake, onOpenLake },
  ref
) {
  useImperativeHandle(ref, () => ({
    focusLake() {
      // The web fallback has no native camera to move.
    }
  }));

  return (
    <View className="flex-1 bg-[#d9f3ee]">
      <View className="absolute inset-0">
        <View className="h-[34%] bg-[#bfe8e1]" />
        <View className="h-[26%] bg-[#cfeee0]" />
        <View className="h-[40%] bg-[#e6f5d7]" />
      </View>
      <ScrollView className="flex-1 px-5 pb-64 pt-28" contentContainerClassName="gap-3">
        {lakes.length ? lakes.map((lake) => {
          const active = selectedLake?.id === lake.id;
          return (
            <Pressable
              key={lake.id}
              onPress={() => onOpenLake(lake)}
              className={`rounded-lg border px-4 py-3 shadow-sm ${
                active ? "border-clay bg-white" : "border-teal-100 bg-white/90"
              }`}
            >
              <Text className="text-base font-bold text-ink">{lake.nameKa}</Text>
              <Text className="text-xs text-slate-600">{lake.name}</Text>
              <Text className="mt-2 text-xs text-slate-500">
                {lake.latitude.toFixed(3)}, {lake.longitude.toFixed(3)}
              </Text>
            </Pressable>
          );
        }) : (
          <StateMessage icon="map-outline" title="Loading map" message="Lakes will appear here once the catalog is ready." />
        )}
      </ScrollView>
    </View>
  );
});
