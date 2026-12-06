import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const STORAGE_KEY = "@saved_aliens_b231210053";

function getStatusColor(status) {
  if (status === "Alive") return "green";
  if (status === "Dead") return "red";
  return "gray";
}

function ListScreen({ navigation }) {
  const [characters, setCharacters] = useState([]);
  const [nextUrl, setNextUrl] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  async function fetchCharacters(url, isLoadMore = false) {
    try {
      if (isLoadMore) setLoadingMore(true);
      else setLoading(true);

      const res = await fetch(url);
      const data = await res.json();

      if (isLoadMore) {
        setCharacters((prev) => [...prev, ...(data.results || [])]);
      } else {
        setCharacters(data.results || []);
      }
      setNextUrl(data.info?.next || null);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    fetchCharacters("https://rickandmortyapi.com/api/character?species=Alien");
  }, []);

  const filtered = characters.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Karakter ara..."
        value={search}
        onChangeText={setSearch}
      />

      {filtered.length === 0 && !loading ? (
        <Text style={styles.emptyText}>Sonuç bulunamadı</Text>
      ) : (
        <Text style={styles.countText}>{filtered.length} kayıt</Text>
      )}

      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          onEndReached={() => {
            if (nextUrl && !loadingMore && !search) {
              fetchCharacters(nextUrl, true);
            }
          }}
          onEndReachedThreshold={0.5}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate("Detay", { character: item })}
            >
              <Image source={{ uri: item.image }} style={styles.avatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.name}</Text>
                <Text
                  style={[
                    styles.badge,
                    { backgroundColor: getStatusColor(item.status) },
                  ]}
                >
                  {item.status}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

function DetailScreen({ route }) {
  const { character } = route.params;
  const [savedList, setSavedList] = useState([]);

  useEffect(() => {
    loadSaved();
  }, []);

  async function loadSaved() {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    setSavedList(raw ? JSON.parse(raw) : []);
  }

  const isSaved = savedList.some((c) => c.id === character.id);

  async function toggleSave() {
    let updated;
    if (isSaved) {
      updated = savedList.filter((c) => c.id !== character.id);
    } else {
      updated = [...savedList, character];
    }
    setSavedList(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  return (
    <View style={styles.container}>
      <Image source={{ uri: character.image }} style={styles.detailImage} />
      <Text style={styles.detailTitle}>{character.name}</Text>
      <Text>Durum: {character.status}</Text>
      <Text>Tür: {character.species}</Text>
      <Text>Cinsiyet: {character.gender}</Text>
      <Text>Köken: {character.origin?.name}</Text>
      <Text>Konum: {character.location?.name}</Text>
      <Text>Bölüm sayısı: {character.episode?.length || 0}</Text>

      <TouchableOpacity style={styles.button} onPress={toggleSave}>
        <Text style={styles.buttonText}>
          {isSaved ? "Kaydedilenlerden çıkar" : "Kaydet"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function SavedScreen({ navigation }) {
  const [savedList, setSavedList] = useState([]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", async () => {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      setSavedList(raw ? JSON.parse(raw) : []);
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <View style={styles.container}>
      <FlatList
        data={savedList}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Henüz kayıt yok</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("Detay", { character: item })}
          >
            <Image source={{ uri: item.image }} style={styles.avatar} />
            <Text style={styles.title}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

function HomeTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Liste" component={ListScreen} />
      <Tab.Screen name="Kaydedilenler" component={SavedScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="AnaEkran"
          component={HomeTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="Detay" component={DetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: "#fff" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  countText: { marginBottom: 8, fontWeight: "bold" },
  emptyText: { textAlign: "center", marginTop: 20, fontSize: 16 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 8,
    marginBottom: 8,
  },
  avatar: { width: 56, height: 56, borderRadius: 28, marginRight: 12 },
  title: { fontSize: 16, fontWeight: "bold" },
  badge: {
    alignSelf: "flex-start",
    color: "#fff",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
  },
  detailImage: {
    width: 180,
    height: 180,
    borderRadius: 12,
    alignSelf: "center",
    marginBottom: 12,
  },
  detailTitle: { fontSize: 22, fontWeight: "bold", marginBottom: 8 },
  button: {
    marginTop: 16,
    backgroundColor: "#222",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
});

