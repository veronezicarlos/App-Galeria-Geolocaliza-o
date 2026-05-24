import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function OrganizacaoAbas() {
  return (
 <Tabs screenOptions={{ tabBarActiveTintColor: "#2563eb" }}>
  <Tabs.Screen
    name="index"
    options={{
      title: "Galeria",
      tabBarIcon: ({ color, size }) => (
        <Ionicons name="images" color={color} size={size} />
      ),
    }}
  />
  <Tabs.Screen
    name="add"
    options={{
      title: "Adicionar",
      tabBarIcon: ({ color, size }) => (
        <Ionicons name="camera" color={color} size={size} />
      ),
    }}
  />
  <Tabs.Screen
    name="mapa"
    options={{
      title: "Mapa",
      tabBarIcon: ({ color, size }) => (
        <Ionicons name="map" color={color} size={size} />
      ),
    }}
  />
</Tabs>
  );
}