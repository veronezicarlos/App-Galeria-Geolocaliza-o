import RepositorioFoto, {
    PhotoType,
} from "@/database/repositories/repositorio.foto";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    Alert,
    FlatList,
    Image,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

function formatTime(isoString?: string) {
  if (!isoString) return "";
  const d = new Date(isoString);
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

export default function Galeria() {
  const [photos, setPhotos] = useState<Required<PhotoType>[]>([]);
  const [fotoAberta, setFotoAberta] = useState<Required<PhotoType> | null>(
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

  function deletar(id: number) {
    Alert.alert("Excluir", "Remover esta foto?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => {
          repo.delete(id);
          setPhotos(repo.getAll());
        },
      },
    ]);
  }

  return (
    <View style={{ flex: 1 }}>
      <Modal
        visible={!!fotoAberta}
        transparent
        onRequestClose={() => setFotoAberta(null)}
      >
        <View style={{ flex: 1, backgroundColor: "#000" }}>
          <Image
            source={{ uri: fotoAberta?.image_uri }}
            style={{ flex: 1 }}
            resizeMode="contain"
          />
          <Text
            style={{
              color: "#fff",
              textAlign: "center",
              paddingHorizontal: 8,
              paddingTop: 8,
              fontSize: 16,
              fontWeight: "600",
            }}
          >
            {fotoAberta?.title}
          </Text>
          <Text
            style={{
              color: "#aaa",
              textAlign: "center",
              fontSize: 12,
              paddingBottom: 4,
            }}
          >
            {fotoAberta?.created_at}
          </Text>
          <TouchableOpacity
            onPress={() => setFotoAberta(null)}
            style={{ padding: 20 }}
          >
            <Text style={{ color: "#fff", textAlign: "center", fontSize: 16 }}>
              ✕ Fechar
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {photos.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Nenhuma foto ainda</Text>
        </View>
      ) : (
        <FlatList
          data={photos}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          contentContainerStyle={{ padding: 8, paddingBottom: 90 }}
          columnWrapperStyle={{ gap: 8 }}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.tile}
              onPress={() => setFotoAberta(item)}
              onLongPress={() => deletar(item.id)}
            >
              <Image source={{ uri: item.image_uri }} style={styles.image} />
              <View style={styles.tileInfo}>
                <Text numberOfLines={1} style={styles.tileTitle}>
                  {item.title}
                </Text>
                <Text numberOfLines={1} style={styles.tileDate}>
                  {formatTime(item.created_at)}
                </Text>
                <Text numberOfLines={1} style={styles.tileCoords}>
                  {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/(tabs)/add")}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { color: "#6b7280", fontSize: 16 },
  tile: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    borderRadius: 10,
    overflow: "hidden",
  },
  image: { width: "100%", height: 150 },
  tileInfo: { padding: 6 },
  tileTitle: { fontWeight: "600", fontSize: 13 },
  tileDate: { color: "#6b7280", fontSize: 11, marginTop: 2 },
  tileCoords: { color: "#9ca3af", fontSize: 10, marginTop: 1 },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabText: { color: "#fff", fontSize: 32, lineHeight: 36, fontWeight: "300" },
});
