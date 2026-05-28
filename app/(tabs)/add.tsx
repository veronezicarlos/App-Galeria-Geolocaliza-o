import RepositorioFoto from "@/database/repositories/repositorio.foto";
import { Ionicons } from "@expo/vector-icons";
import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Add() {
  const [facing, setFacing] = useState<CameraType>("back");
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);
  const [titulo, setTitulo] = useState("");
  const [step, setStep] = useState<"form" | "camera" | "preview">("form");
  const cameraRef = useRef<CameraView>(null);
  const repo = new RepositorioFoto();

  useEffect(() => {
    Location.requestForegroundPermissionsAsync();
  }, []);

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>
          Precisamos de acesso à câmera e localização
        </Text>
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
      setStep("preview");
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
      setStep("form");
    } catch (error) {
      Alert.alert("Falha ao salvar a foto");
      console.log(error);
    }
  };

  const toggleCamera = () => setFacing(facing === "back" ? "front" : "back");
  const discardPhoto = () => {
    setPhoto(null);
    setStep("form");
  };

  const goToCamera = () => {
    if (!titulo.trim()) {
      Alert.alert("Informe um título antes de continuar");
      return;
    }
    setStep("camera");
  };

  const pickFromGallery = async () => {
    if (!titulo.trim()) {
      Alert.alert("Informe um título antes de continuar");
      return;
    }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permissão necessária",
        "Precisamos de acesso à sua galeria de fotos.",
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });
    if (!result.canceled && result.assets.length > 0) {
      setPhoto(result.assets[0].uri);
      setStep("preview");
    }
  };

  if (step === "form") {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Nova foto</Text>
        <TextInput
          style={styles.input}
          placeholder="Título da foto"
          value={titulo}
          onChangeText={setTitulo}
        />
        <TouchableOpacity
          style={[styles.button, styles.choiceBtn]}
          onPress={goToCamera}
        >
          <Ionicons name="camera" size={20} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.buttonText}>Câmera</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.choiceBtn]}
          onPress={pickFromGallery}
        >
          <Ionicons name="images" size={20} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.buttonText}>Galeria</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (step === "preview" && photo) {
    return (
      <View style={styles.container}>
        <Text style={styles.previewTitle}>{titulo}</Text>
        <Image source={{ uri: photo }} style={styles.preview} />
        <View style={styles.previewButtons}>
          <TouchableOpacity
            style={[styles.button, styles.discard]}
            onPress={discardPhoto}
          >
            <Text style={styles.buttonText}>Descartar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.save]}
            onPress={() => handleSaveImage(photo!)}
          >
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
            <Ionicons name="camera-reverse" size={28} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
            <View style={styles.captureInner} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => { setStep("form"); }}
          >
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  camera: { flex: 1 },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    width: 220,
  },
  text: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 20,
    textAlign: "center",
  },
  previewTitle: {
    padding: 12,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    backgroundColor: "#f3f4f6",
  },
  choiceBtn: { width: 220, marginBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "center" },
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
});
