import { forwardRef, useImperativeHandle, useRef } from "react";
import MapView, { Marker, PROVIDER_GOOGLE, type MapViewProps } from "react-native-maps";
import type { LakeMapHandle, LakeMapProps } from "./LakeMap.types";

const georgiaRegion: MapViewProps["initialRegion"] = {
  latitude: 42.05,
  longitude: 43.75,
  latitudeDelta: 3.1,
  longitudeDelta: 4.2
};

export const LakeMap = forwardRef<LakeMapHandle, LakeMapProps>(function LakeMap(
  { lakes, selectedLake, onOpenLake },
  ref
) {
  const mapRef = useRef<MapView>(null);

  useImperativeHandle(ref, () => ({
    focusLake(lake) {
      mapRef.current?.animateToRegion(
        {
          latitude: lake.latitude,
          longitude: lake.longitude,
          latitudeDelta: 0.22,
          longitudeDelta: 0.22
        },
        500
      );
    }
  }));

  return (
    <MapView ref={mapRef} provider={PROVIDER_GOOGLE} style={{ flex: 1 }} initialRegion={georgiaRegion}>
      {lakes.map((lake) => (
        <Marker
          key={lake.id}
          coordinate={{ latitude: lake.latitude, longitude: lake.longitude }}
          title={`${lake.nameKa} / ${lake.name}`}
          description={lake.region?.nameKa ?? lake.region?.name}
          pinColor={selectedLake?.id === lake.id ? "#b45309" : "#0f766e"}
          onPress={() => onOpenLake(lake)}
        />
      ))}
    </MapView>
  );
});
