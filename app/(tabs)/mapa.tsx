import RepositorioFoto, {
  PhotoType,
} from "@/database/repositories/repositorio.foto";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Callout, Marker } from "react-native-maps";

function formatTime(isoString?: string) {
  if (!isoString) return "";
  const d = new Date(isoString);
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

export default function Mapa() {
  const [photos, setPhotos] = useState<Required<PhotoType>[]>([]);
  const [selecionada, setSelecionada] = useState<Required<PhotoType> | null>(
    null,
  );
  const repo = new RepositorioFoto();

  useFocusEffect(
    useCallback(() => {
      try {
        setPhotos(repo.getAll());
      } catch {
        Alert.alert("Erro", "Não foi possível carregar as fotos.");
      }
    }, []),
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
            onCalloutPress={() => setSelecionada(p)}
          >
            <Callout onPress={() => setSelecionada(p)}>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{p.title}</Text>
                <Image
                  source={{ uri: p.image_uri }}
                  style={styles.calloutImage}
                  resizeMode="cover"
                />
                <Text style={styles.calloutTime}>
                  {formatTime(p.created_at)}
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      <Modal
        visible={!!selecionada}
        transparent
        animationType="fade"
        onRequestClose={() => setSelecionada(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{selecionada?.title}</Text>
            <Image
              source={{ uri: selecionada?.image_uri }}
              style={styles.modalImage}
              resizeMode="cover"
            />
            <Text style={styles.modalTime}>
              {formatTime(selecionada?.created_at)}
            </Text>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setSelecionada(null)}
            >
              <Text style={styles.closeBtnText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  callout: { width: 160, alignItems: "center", padding: 6 },
  calloutTitle: {
    fontWeight: "700",
    fontSize: 13,
    marginBottom: 6,
    textAlign: "center",
  },
  calloutImage: { width: 140, height: 100, borderRadius: 6 },
  calloutTime: { color: "#6b7280", fontSize: 12, marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    width: 280,
    alignItems: "center",
  },
  modalTitle: {
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 10,
    textAlign: "center",
  },
  modalImage: { width: 248, height: 180, borderRadius: 8 },
  modalTime: { color: "#6b7280", fontSize: 13, marginTop: 8 },
  closeBtn: {
    marginTop: 14,
    backgroundColor: "#2563eb",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  closeBtnText: { color: "#fff", fontWeight: "600" },
});
