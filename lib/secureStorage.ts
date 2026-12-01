// Same surface PulseTrak's encrypted storage exposes, backed by plain AsyncStorage for now.
// Notes are not sensitive user data, so encryption can be added later if needed.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const secureStorage = {
  getItem: (key: string) => AsyncStorage.getItem(key),
  setItem: (key: string, value: string) => AsyncStorage.setItem(key, value),
  removeItem: (key: string) => AsyncStorage.removeItem(key),
  async multiSet(pairs: [string, string][]) { await AsyncStorage.multiSet(pairs); },
  async multiGet(keys: string[]): Promise<[string, string | null][]> {
    return (await AsyncStorage.multiGet(keys)).map(([k, v]) => [k, v] as [string, string | null]);
  },
};
