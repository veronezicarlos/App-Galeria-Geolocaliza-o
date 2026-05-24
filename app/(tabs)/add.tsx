import { useEffect, useRef, useState } from "react";
import * as FileSystem from "expo-file-system/legacy";
import * as Location from "expo-location";
import RepositorioFoto from "@/database/repositories/repositorio.foto";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  TextInput,
} from "react-native";
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";

export default function Add() {
  const [facing, setFacing] = useState<CameraType>("back");
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);
  const [titulo, setTitulo] = useState("");
  const cameraRef = useRef<CameraView>(null);
  const repo = new RepositorioFoto();

  useEffect(() => {
  Location.requestForegroundPermissionsAsync();
}, []);

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Precisamos de acesso à câmera</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Permitir</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (!cameraRef.current) return;
    try {
      const result = await cameraRef.current.takePictureAsync();
      setPhoto(result.uri);
    } catch (error) {
      Alert.alert("Erro", "Falha ao tirar foto");
    }
  };

  const handleSaveImage = async (uri: string) => {
    if (!titulo.trim()) {
      Alert.alert("Informe um título");
      return;
    }
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permissão de localização negada");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const nomeArquivo = `foto_${Date.now()}.jpg`;
      const destino = (FileSystem.documentDirectory ?? "") + nomeArquivo;
      await FileSystem.copyAsync({ from: uri, to: destino });
      repo.create({
        title: titulo,
        image_uri: destino,
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      Alert.alert("Foto salva");
      setPhoto(null);
      setTitulo("");
    } catch (error) {
      Alert.alert("Falha ao salvar a foto");
      console.log(error);
    }
  };

  const toggleCamera = () =>
    setFacing(facing === "back" ? "front" : "back");
  const discardPhoto = () => setPhoto(null);

  if (photo) {
    return (
      <View style={styles.container}>
        <TextInput
          style={styles.input}
          placeholder="Título da foto"
          value={titulo}
          onChangeText={setTitulo}
        />
        <Image source={{ uri: photo }} style={styles.preview} />
        <View style={styles.previewButtons}>
          <TouchableOpacity style={[styles.button, styles.discard]} onPress={discardPhoto}>
            <Text style={styles.buttonText}>Descartar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.save]} onPress={() => handleSaveImage(photo!)}>
            <Text style={styles.buttonText}>Salvar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
        <View style={styles.controls}>
          <TouchableOpacity style={styles.iconButton} onPress={toggleCamera}>
            <Text style={styles.icon}>🔄</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
            <View style={styles.captureInner} />
          </TouchableOpacity>
          <View style={styles.placeholder} />
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  camera: { flex: 1 },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 12,
    margin: 12,
    fontSize: 16,
  },
  text: { fontSize: 16, marginBottom: 16, textAlign: "center" },
  button: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: { color: "#fff", fontWeight: "600" },
  preview: { flex: 1 },
  previewButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 16,
    backgroundColor: "#000",
  },
  discard: { backgroundColor: "#ef4444" },
  save: { backgroundColor: "#16a34a" },
  controls: {
    position: "absolute",
    bottom: 32,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  iconButton: { padding: 10 },
  icon: { fontSize: 28 },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  captureInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#000",
  },
  placeholder: { width: 48 },
});
