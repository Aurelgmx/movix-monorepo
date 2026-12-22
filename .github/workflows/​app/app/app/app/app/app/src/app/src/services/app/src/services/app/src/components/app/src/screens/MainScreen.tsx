import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FullscreenWebPlayer } from '../components/FullscreenWebPlayer';
import { buildLaunchUrl } from '../services/api';

export const MainScreen: React.FC = () => {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    buildLaunchUrl()
      .then(setUrl)
      .catch(() => setUrl('http://10.0.2.2:5173'));
  }, []);

  if (!url) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#e11d48" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FullscreenWebPlayer initialUrl={url} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#09090b' },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#09090b' },
});
