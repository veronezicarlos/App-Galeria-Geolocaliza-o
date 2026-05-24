import RepositorioFoto, { PhotoType } from "@/database/repositories/repositorio.foto";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, View, Image } from "react-native";
import MapView, { Marker } from "react-native-maps";

export default function Mapa() {
  const [photos, setPhotos] = useState<Required<PhotoType>[]>([]);
  const repo = new RepositorioFoto();

  useFocusEffect(
    useCallback(() => {
      setPhotos(repo.getAll());
    }, [])
  );

  return (
    <View style={styles.container}>
      <MapView
        style={StyleSheet.absoluteFill}
        initialRegion={{
          latitude: -14.235,
          longitude: -51.9253,
          latitudeDelta: 40,
          longitudeDelta: 40,
        }}
      >
        {photos.map((p) => (
          <Marker
            key={p.id}
            coordinate={{ latitude: p.latitude, longitude: p.longitude }}
            title={p.title}
          >
            <View style={styles.pin}>
              <View style={styles.pinBalloon}>
                <Image source={{ uri: p.image_uri }} style={styles.pinImage} resizeMode="cover" />
              </View>
              <View style={styles.pinTail} />
            </View>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}

const PIN_W = 60;
const PIN_H = 60;

const styles = StyleSheet.create({
  container: { flex: 1 },
  pin: { alignItems: "center" },
  pinBalloon: {
    width: PIN_W,
    height: PIN_H,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: "#e53935",
    overflow: "hidden",
    backgroundColor: "#e53935",
  },
  pinImage: {
    width: "100%",
    height: "100%",
  },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 14,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#e53935",
    marginTop: -1,
  },
});