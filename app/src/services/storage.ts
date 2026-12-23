import AsyncStorage from '@react-native-async-storage/async-storage';

export const localStore = {
  async getServerUrl(): Promise<string> {
    return (await AsyncStorage.getItem('movix_server_url')) || 'http://10.0.2.2:5173';
  },
  async getLastPath(): Promise<string> {
    return (await AsyncStorage.getItem('movix_last_path')) || '/';
  },
  async setLastPath(path: string): Promise<void> {
    await AsyncStorage.setItem('movix_last_path', path);
  },
  async saveSession(token: string, profileId: string): Promise<void> {
    await AsyncStorage.multiSet([
      ['movix_access_token', token],
      ['movix_profile_id', profileId],
    ]);
  },
};
