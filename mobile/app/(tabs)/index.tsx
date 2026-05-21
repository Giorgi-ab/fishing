import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LakeDetailModal } from "../../components/LakeDetailModal";
import { LakeMap } from "../../components/LakeMap";
import type { LakeMapHandle } from "../../components/LakeMap.types";
import { SmartSearch } from "../../components/SmartSearch";
import { StateMessage } from "../../components/StateMessage";
import { api } from "../../src/api/client";
import { useAuth } from "../../src/context/AuthContext";
import type { Lake, RegionWithLakes } from "../../src/types/api";

export default function MapScreen() {
  const { user, logout } = useAuth();
  const mapRef = useRef<LakeMapHandle>(null);
  const [regions, setRegions] = useState<RegionWithLakes[]>([]);
  const [selectedLake, setSelectedLake] = useState<Lake | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);

  const lakes = useMemo(() => regions.flatMap((region) => region.lakes), [regions]);
  const filteredRegions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return regions
      .filter((region) => !activeRegionId || region.id === activeRegionId)
      .map((region) => ({
        ...region,
        lakes: region.lakes.filter((lake) => {
          if (!normalizedQuery) return true;
          return `${lake.name} ${lake.nameKa} ${region.name} ${region.nameKa}`.toLowerCase().includes(normalizedQuery);
        })
      }))
      .filter((region) => region.lakes.length || !normalizedQuery);
  }, [activeRegionId, query, regions]);

  const visibleLakeCount = useMemo(() => filteredRegions.reduce((total, region) => total + region.lakes.length, 0), [filteredRegions]);

  async function loadLakes() {
    setLoading(true);
    setError("");
    try {
      const response = await api.getLakes();
      setRegions(response.regions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load lakes");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadLakes();
  }, []);

  function focusLake(lake: Lake) {
    setSelectedLake(lake);
    mapRef.current?.focusLake(lake);
  }

  function openLake(lake: Lake) {
    focusLake(lake);
    setModalVisible(true);
  }

  function openLakeById(lakeId: string) {
    const lake = lakes.find((item) => item.id === lakeId);
    if (lake) openLake(lake);
  }

  return (
    <View className="flex-1 bg-[#dff5ef]">
      <LakeMap ref={mapRef} lakes={lakes} selectedLake={selectedLake} onOpenLake={openLake} />

      <SafeAreaView pointerEvents="box-none" className="absolute inset-x-0 top-0">
        <View className="mx-4 mt-2 rounded-2xl border border-white/70 bg-white/95 px-4 py-3 shadow-sm">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <Text className="text-xl font-extrabold text-ink">Fishing Georgia</Text>
              <Text className="mt-1 text-xs font-semibold text-slate-500">
                {user?.name ?? "Guest"} · {lakes.length} lakes · live planning
              </Text>
            </View>
            <Pressable onPress={logout} className="h-10 w-10 items-center justify-center rounded-full bg-mist">
              <Ionicons name="log-out-outline" size={20} color="#0f766e" />
            </Pressable>
          </View>
          {selectedLake ? (
            <Pressable onPress={() => setModalVisible(true)} className="mt-3 flex-row items-center justify-between rounded-xl bg-teal-50 px-3 py-3">
              <View className="flex-1">
                <Text className="text-xs font-bold uppercase text-river">Selected lake</Text>
                <Text className="mt-1 text-sm font-extrabold text-ink">{selectedLake.nameKa} · {selectedLake.name}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#0f766e" />
            </Pressable>
          ) : null}
        </View>
      </SafeAreaView>

      <View className="absolute inset-x-0 bottom-0 max-h-[64%] rounded-t-3xl border border-teal-50 bg-white shadow-lg">
        <View className="items-center pt-3">
          <View className="h-1 w-12 rounded-full bg-slate-300" />
        </View>

        {loading ? (
          <View className="h-72 items-center justify-center">
            <ActivityIndicator size="large" color="#0f766e" />
            <Text className="mt-3 text-sm font-semibold text-slate-500">Loading Georgian lakes...</Text>
          </View>
        ) : error ? (
          <StateMessage
            icon="cloud-offline-outline"
            title="Could not load lakes"
            message={error}
            actionLabel="Try again"
            onAction={() => void loadLakes()}
          />
        ) : (
          <>
            <View className="px-4 pb-3 pt-4">
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="text-2xl font-extrabold text-ink">Find a spot</Text>
                  <Text className="mt-1 text-sm text-slate-500">{visibleLakeCount} matching lakes across Georgia</Text>
                </View>
                <View className="rounded-xl bg-mist px-3 py-2">
                  <Text className="text-xs font-bold text-river">Today</Text>
                </View>
              </View>

              <View className="mt-4 flex-row items-center gap-2 rounded-2xl border border-teal-100 bg-mist px-3 py-2">
                <Ionicons name="search" size={18} color="#64748b" />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search lake or region"
                  placeholderTextColor="#78908d"
                  className="h-10 flex-1 text-base text-ink"
                />
                {query ? (
                  <Pressable onPress={() => setQuery("")} className="h-8 w-8 items-center justify-center rounded-full bg-white">
                    <Ionicons name="close" size={16} color="#64748b" />
                  </Pressable>
                ) : null}
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
                <View className="flex-row gap-2">
                  <RegionChip label="All" active={!activeRegionId} onPress={() => setActiveRegionId(null)} />
                  {regions.map((region) => (
                    <RegionChip
                      key={region.id}
                      label={region.nameKa}
                      active={activeRegionId === region.id}
                      onPress={() => setActiveRegionId(region.id)}
                    />
                  ))}
                </View>
              </ScrollView>
            </View>

            <ScrollView className="max-h-72 px-4" contentContainerClassName="pb-4">
              {visibleLakeCount ? (
                filteredRegions.map((region) => (
                  <View key={region.id} className="mb-5">
                    <Text className="mb-2 text-xs font-extrabold uppercase text-slate-500">
                      {region.nameKa} · {region.name}
                    </Text>
                  {region.lakes.length ? (
                    <View className="gap-2">
                      {region.lakes.map((lake) => (
                        <Pressable
                          key={lake.id}
                          onPress={() => openLake(lake)}
                          className={`rounded-2xl border px-3 py-3 ${
                            selectedLake?.id === lake.id ? "border-clay bg-amber-50" : "border-teal-100 bg-mist"
                          }`}
                        >
                          <View className="flex-row items-center justify-between gap-3">
                            <View className="flex-1">
                              <Text className="text-base font-extrabold text-ink">{lake.nameKa}</Text>
                              <Text className="text-xs text-slate-600">{lake.name}</Text>
                            </View>
                            <View className="h-9 w-9 items-center justify-center rounded-full bg-white">
                              <Ionicons name="information" size={18} color="#0f766e" />
                            </View>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                  ) : (
                    <Text className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-500">No seeded lakes in this region yet.</Text>
                  )}
                  </View>
                ))
              ) : (
                <StateMessage
                  icon="search-outline"
                  title="No lakes found"
                  message="Try a different lake name, region, or clear the filter."
                  actionLabel="Clear filters"
                  onAction={() => {
                    setQuery("");
                    setActiveRegionId(null);
                  }}
                />
              )}
            </ScrollView>
            <SmartSearch onSelectLake={openLakeById} />
          </>
        )}
      </View>

      <LakeDetailModal lake={selectedLake} visible={modalVisible} onClose={() => setModalVisible(false)} />
    </View>
  );
}

function RegionChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      className={`h-9 items-center justify-center rounded-full px-4 ${active ? "bg-river" : "bg-slate-100"}`}
    >
      <Text className={`text-xs font-bold ${active ? "text-white" : "text-slate-600"}`}>{label}</Text>
    </Pressable>
  );
}
