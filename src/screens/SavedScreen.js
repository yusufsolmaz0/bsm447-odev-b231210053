import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEY } from "./DetailScreen";

export default function SavedScreen({ navigation }) {
  const [savedList, setSavedList] = useState([]);

  async function loadSaved() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      setSavedList(raw ? JSON.parse(raw) : []);
    } catch (error) {
      console.error("Kaydedilenleri yükleme hatası:", error);
    }
  }

  useEffect(() => {
    loadSaved();
    const unsubscribe = navigation.addListener("focus", loadSaved);
    return unsubscribe;
  }, [navigation]);

  return (
    <View style={styles.container}>
      <FlatList
        data={savedList}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Henüz kaydedilen karakter yok.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("Detay", { character: item })}
          >
            <Image source={{ uri: item.image }} style={styles.avatar} />
            <View style={styles.infoBox}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.subText}>{item.origin?.name || ""}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
    backgroundColor: "#ffffff",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 28,
    fontSize: 16,
    color: "#475569",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: "#f8fafc",
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    marginRight: 12,
    backgroundColor: "#e2e8f0",
  },
  infoBox: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
  subText: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 3,
  },
});