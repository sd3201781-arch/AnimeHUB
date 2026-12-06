import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AnimeCard from '../components/AnimeCard';
import { fetchList, searchAnime } from '../api';
import { colors } from '../theme';

const TABS = [
  { key: 'airing', label: 'Airing' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past' },
];

export default function BrowseScreen({ onSelect }) {
  const [mode, setMode] = useState('airing');
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  const load = useCallback(
    async (pageToLoad, replace) => {
      const myRequest = ++requestId.current;
      setLoading(true);
      setError(null);
      try {
        const result = query
          ? await searchAnime(query, pageToLoad)
          : await fetchList(mode, pageToLoad);
        if (myRequest !== requestId.current) return; // a newer request replaced this one
        setItems((prev) => {
          const merged = replace ? result.items : [...prev, ...result.items];
          const seen = new Set();
          return merged.filter((a) => (seen.has(a.mal_id) ? false : seen.add(a.mal_id)));
        });
        setHasNext(result.hasNext);
        setPage(pageToLoad);
      } catch (e) {
        if (myRequest !== requestId.current) return;
        setError(e.message || 'Something went wrong');
      } finally {
        if (myRequest === requestId.current) setLoading(false);
      }
    },
    [mode, query]
  );

  // Reload from page 1 whenever the tab or search query changes.
  useEffect(() => {
    setItems([]);
    setHasNext(false);
    load(1, true);
  }, [load]);

  const onEnd = () => {
    if (!loading && hasNext) load(page + 1, false);
  };

  const submitSearch = () => setQuery(input.trim());
  const clearSearch = () => {
    setInput('');
    setQuery('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>AnimeHUB</Text>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.search}
          placeholder="Search anime..."
          placeholderTextColor={colors.muted}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={submitSearch}
          returnKeyType="search"
        />
        {(input.length > 0 || query.length > 0) && (
          <Pressable onPress={clearSearch} style={styles.clear}>
            <Text style={styles.clearText}>✕</Text>
          </Pressable>
        )}
      </View>

      {query ? (
        <Text style={styles.resultsLabel}>Results for "{query}"</Text>
      ) : (
        <View style={styles.tabs}>
          {TABS.map((t) => (
            <Pressable
              key={t.key}
              onPress={() => setMode(t.key)}
              style={[styles.tab, mode === t.key && styles.tabActive]}
            >
              <Text style={[styles.tabText, mode === t.key && styles.tabTextActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {error && items.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={() => load(1, true)} style={styles.retry}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(a) => String(a.mal_id)}
          renderItem={({ item }) => <AnimeCard anime={item} onPress={() => onSelect(item.mal_id)} />}
          onEndReached={onEnd}
          onEndReachedThreshold={0.5}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            loading ? null : <Text style={styles.empty}>No anime found.</Text>
          }
          ListFooterComponent={
            loading ? <ActivityIndicator color={colors.accent} style={{ margin: 20 }} /> : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { color: colors.text, fontSize: 26, fontWeight: '800', padding: 16, paddingBottom: 8 },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 12 },
  search: {
    flex: 1,
    backgroundColor: colors.card,
    color: colors.text,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  clear: { position: 'absolute', right: 12, padding: 6 },
  clearText: { color: colors.muted, fontSize: 16 },
  tabs: { flexDirection: 'row', margin: 12 },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: colors.card,
    marginRight: 8,
  },
  tabActive: { backgroundColor: colors.accent },
  tabText: { color: colors.muted, fontWeight: '600' },
  tabTextActive: { color: '#fff' },
  resultsLabel: { color: colors.muted, margin: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  error: { color: colors.error, textAlign: 'center', marginBottom: 12 },
  retry: { backgroundColor: colors.accent, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  retryText: { color: '#fff', fontWeight: '700' },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 40 },
});
