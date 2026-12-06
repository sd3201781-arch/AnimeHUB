import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { fetchAnime } from '../api';
import { colors } from '../theme';

export default function DetailScreen({ id, onBack }) {
  const [anime, setAnime] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setAnime(null);
    setError(null);
    fetchAnime(id)
      .then((a) => !cancelled && setAnime(a))
      .catch((e) => !cancelled && setError(e.message || 'Something went wrong'));
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  const trailer = anime && anime.trailer && anime.trailer.url;
  const img = anime && anime.images && anime.images.jpg && anime.images.jpg.large_image_url;

  return (
    <View style={styles.container}>
      <Pressable onPress={onBack} style={styles.back}>
        <Text style={styles.backText}>← Back</Text>
      </Pressable>

      {error ? (
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={() => setAttempt((n) => n + 1)} style={styles.button}>
            <Text style={styles.buttonText}>Try again</Text>
          </Pressable>
        </View>
      ) : !anime ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} size="large" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
          {img && <Image source={{ uri: img }} style={styles.poster} resizeMode="cover" />}
          <View style={styles.pad}>
            <Text style={styles.title}>{anime.title_english || anime.title}</Text>
            {anime.title_japanese ? <Text style={styles.sub}>{anime.title_japanese}</Text> : null}

            <View style={styles.row}>
              {anime.score ? <Text style={styles.score}>★ {anime.score}</Text> : null}
              {anime.status ? <Text style={styles.chip}>{anime.status}</Text> : null}
              {anime.type ? <Text style={styles.chip}>{anime.type}</Text> : null}
              {anime.episodes ? <Text style={styles.chip}>{anime.episodes} eps</Text> : null}
            </View>

            {anime.aired && anime.aired.string ? (
              <Text style={styles.line}>Aired: {anime.aired.string}</Text>
            ) : null}
            {anime.season && anime.year ? (
              <Text style={styles.line}>Season: {anime.season} {anime.year}</Text>
            ) : null}
            {anime.studios && anime.studios.length > 0 ? (
              <Text style={styles.line}>Studio: {anime.studios.map((s) => s.name).join(', ')}</Text>
            ) : null}
            {anime.genres && anime.genres.length > 0 ? (
              <View style={styles.row}>
                {anime.genres.map((g) => (
                  <Text key={g.mal_id} style={styles.genre}>{g.name}</Text>
                ))}
              </View>
            ) : null}

            <Text style={styles.heading}>Synopsis</Text>
            <Text style={styles.body}>{anime.synopsis || 'No synopsis available yet.'}</Text>

            {trailer ? (
              <Pressable onPress={() => Linking.openURL(trailer)} style={styles.button}>
                <Text style={styles.buttonText}>▶ Watch trailer</Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  back: { padding: 14 },
  backText: { color: colors.accent, fontSize: 16, fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  error: { color: colors.error, textAlign: 'center', marginBottom: 12 },
  poster: { width: '100%', height: 360, backgroundColor: colors.card },
  pad: { padding: 16 },
  title: { color: colors.text, fontSize: 22, fontWeight: '800' },
  sub: { color: colors.muted, marginTop: 2 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: 10 },
  score: { color: '#ffd166', fontWeight: '800', fontSize: 16, marginRight: 10 },
  chip: {
    color: colors.text,
    backgroundColor: colors.card,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
    overflow: 'hidden',
    fontSize: 12,
  },
  genre: {
    color: '#fff',
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
    overflow: 'hidden',
    fontSize: 12,
  },
  line: { color: colors.muted, marginTop: 8 },
  heading: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: 20, marginBottom: 6 },
  body: { color: colors.text, lineHeight: 22 },
  button: { backgroundColor: colors.accent, padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontWeight: '700' },
});
