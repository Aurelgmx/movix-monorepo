import React, { useRef, useState } from 'react';
import { StyleSheet, View, BackHandler, Platform } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import * as ScreenOrientation from 'expo-screen-orientation';
import { localStore } from '../services/storage';

const INJECTED_JS = `
  (function() {
    document.addEventListener('fullscreenchange', function() {
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      window.ReactNativeWebView && window.ReactNativeWebView.postMessage(
        JSON.stringify({ type: 'FULLSCREEN_CHANGE', isFullscreen: isFs })
      );
    });
  })();
  true;
`;

export const FullscreenWebPlayer: React.FC<{ initialUrl: string }> = ({ initialUrl }) => {
  const webViewRef = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = useState(false);

  React.useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack]);

  const onMessage = async (e: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(e.nativeEvent.data);
      if (data.type === 'FULLSCREEN_CHANGE') {
        await ScreenOrientation.lockAsync(
          data.isFullscreen
            ? ScreenOrientation.OrientationLock.LANDSCAPE
            : ScreenOrientation.OrientationLock.PORTRAIT_UP
        );
      } else if (data.type === 'SESSION_SYNC' && data.token) {
        await localStore.saveSession(data.token, data.profileId || '');
      }
    } catch {
      // Ignore malformed messages
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ uri: initialUrl }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        allowsFullscreenVideo
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        injectedJavaScript={INJECTED_JS}
        onMessage={onMessage}
        onNavigationStateChange={(s) => {
          setCanGoBack(s.canGoBack);
          try {
            const u = new URL(s.url);
            localStore.setLastPath(u.pathname + u.search).catch(() => {});
          } catch {
            // Ignore non-HTTP URLs
          }
        }}
        originWhitelist={['*']}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b' },
  webview: { flex: 1, backgroundColor: '#09090b' },
});
