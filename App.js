import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, SafeAreaView, StyleSheet, View, Platform, StatusBar as RNStatusBar } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import BrowseScreen from './src/screens/BrowseScreen';
import DetailScreen from './src/screens/DetailScreen';
import { colors } from './src/theme';

export default function App() {
  const [selectedId, setSelectedId] = useState(null);

  const closeDetail = useCallback(() => setSelectedId(null), []);

  // Android hardware back button closes the detail page first.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (selectedId !== null) {
        closeDetail();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [selectedId, closeDetail]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.flex}>
        {/* Browse stays mounted so scroll position and search are kept. */}
        <View style={[styles.flex, selectedId !== null && styles.hidden]}>
          <BrowseScreen onSelect={setSelectedId} />
        </View>
        {selectedId !== null && (
          <View style={StyleSheet.absoluteFill}>
            <DetailScreen id={selectedId} onBack={closeDetail} />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 0,
  },
  flex: { flex: 1 },
  hidden: { opacity: 0 },
});
