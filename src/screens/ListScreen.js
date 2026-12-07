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

const INITIAL_URL =
  "https://rickandmortyapi.com/api/character?species=Alien";

function getStatusColor(status) {
  if (status === "Alive") return "#16a34a";
  if (status === "Dead") return "#dc2626";
  return "#6b7280";
}

export default function ListScreen({ navigation }) {
  const [characters, setCharacters] = useState([]);
  const [nextUrl, setNextUrl] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  async function fetchCharacters(url, isLoadMore = false) {
    if (!url) return;
    try {
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      const response = await fetch(url);
      const data = await response.json();
      const incoming = Array.isArray(data.results) ? data.results : [];

      if (isLoadMore) {
        setCharacters((prev) => {
          const existingIds = new Set(prev.map((item) => item.id));
          const uniqueNew = incoming.filter((item) => !existingIds.has(item.id));
          return [...prev, ...uniqueNew];
        });
      } else {
        setCharacters(incoming);
      }

      setNextUrl(data.info?.next || null);
    } catch (error) {
      console.error("Veri çekme hatası:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    fetchCharacters(INITIAL_URL, false);
  }, []);

  const normalizedQuery = search.trim().toLowerCase();
  const filteredCharacters = characters.filter((item) =>
    item.name.toLowerCase().includes(normalizedQuery)
  );

  function handleLoadMore() {
    if (nextUrl && !loadingMore && !loading && !normalizedQuery) {
      fetchCharacters(nextUrl, true);
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Uzaylı karakter ara..."
        value={search}
        onChangeText={setSearch}
        autoCorrect={false}
      />

      <Text style={styles.countText}>{filteredCharacters.length} kayıt</Text>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" />
        </View>
      ) : filteredCharacters.length === 0 ? (
        <Text style={styles.emptyText}>Sonuç bulunamadı</Text>
      ) : (
        <FlatList
          data={filteredCharacters}
          keyExtractor={(item) => String(item.id)}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" />
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate("Detay", { character: item })}
            >
              <Image source={{ uri: item.image }} style={styles.avatar} />
              <View style={styles.infoBox}>
                <Text style={styles.name}>{item.name}</Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: getStatusColor(item.status) },
                  ]}
                >
                  <Text style={styles.badgeText}>{item.status}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
    backgroundColor: "#ffffff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    fontSize: 15,
  },
  countText: {
    marginBottom: 8,
    fontWeight: "600",
    color: "#334155",
  },
  centerBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 24,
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
    width: 58,
    height: 58,
    borderRadius: 29,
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
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6,
  },
  badgeText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
  },
  footerLoader: {
    paddingVertical: 12,
  },
});