import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export default function AnimeCard({ anime, onPress }) {
  const img = anime.images && anime.images.jpg && anime.images.jpg.image_url;
  const title = anime.title_english || anime.title;
  const meta = [anime.type, anime.year || (anime.aired && anime.aired.prop && anime.aired.prop.from && anime.aired.prop.from.year), anime.episodes ? anime.episodes + ' eps' : null]
    .filter(Boolean)
    .join(' · ');
  const genres = (anime.genres || []).slice(0, 3).map((g) => g.name).join(', ');

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      {img ? <Image source={{ uri: img }} style={styles.image} /> : <View style={[styles.image, styles.noImage]} />}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        {!!meta && <Text style={styles.meta}>{meta}</Text>}
        {!!genres && <Text style={styles.meta} numberOfLines={1}>{genres}</Text>}
        {anime.score ? <Text style={styles.score}>★ {anime.score}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    marginHorizontal: 12,
    marginVertical: 6,
    overflow: 'hidden',
  },
  pressed: { opacity: 0.7 },
  image: { width: 90, height: 130, backgroundColor: '#25264a' },
  noImage: { alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, padding: 10, justifyContent: 'center' },
  title: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 4 },
  meta: { color: colors.muted, fontSize: 13, marginTop: 2 },
  score: { color: '#ffd166', fontSize: 14, fontWeight: '700', marginTop: 6 },
});
