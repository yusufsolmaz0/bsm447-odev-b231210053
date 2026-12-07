import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const STORAGE_KEY = "@saved_aliens_b231210053";

export default function DetailScreen({ route }) {
  const { character } = route.params;
  const [savedList, setSavedList] = useState([]);

  useEffect(() => {
    async function loadSaved() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        setSavedList(raw ? JSON.parse(raw) : []);
      } catch (error) {
        console.error("Kayıt okuma hatası:", error);
      }
    }
    loadSaved();
  }, []);

  const isSaved = savedList.some((item) => item.id === character.id);

  async function handleToggleSave() {
    try {
      const updatedList = isSaved
        ? savedList.filter((item) => item.id !== character.id)
        : [...savedList, character];

      setSavedList(updatedList);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
    } catch (error) {
      console.error("Kayıt güncelleme hatası:", error);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={{ uri: character.image }} style={styles.image} />
      <Text style={styles.title}>{character.name}</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Durum:</Text>
        <Text style={styles.value}>{character.status}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Tür (species):</Text>
        <Text style={styles.value}>{character.species}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Cinsiyet:</Text>
        <Text style={styles.value}>{character.gender}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Köken:</Text>
        <Text style={styles.value}>{character.origin?.name || "-"}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Konum:</Text>
        <Text style={styles.value}>{character.location?.name || "-"}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Bölüm sayısı:</Text>
        <Text style={styles.value}>{character.episode?.length || 0}</Text>
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          { backgroundColor: isSaved ? "#b91c1c" : "#0f172a" },
        ]}
        onPress={handleToggleSave}
      >
        <Text style={styles.buttonText}>
          {isSaved ? "Kaydedilenlerden çıkar" : "Kaydet"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: "#ffffff",
  },
  image: {
    width: 190,
    height: 190,
    borderRadius: 14,
    alignSelf: "center",
    marginBottom: 14,
    backgroundColor: "#e2e8f0",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 14,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  label: {
    fontWeight: "600",
    color: "#475569",
  },
  value: {
    fontWeight: "500",
    color: "#0f172a",
    maxWidth: "60%",
    textAlign: "right",
  },
  button: {
    marginTop: 22,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
});