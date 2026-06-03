// Armazenamento do token/JWT na WEB. O expo-secure-store não funciona no
// navegador, então usamos AsyncStorage (baseado em localStorage no web).
import AsyncStorage from '@react-native-async-storage/async-storage';

export async function storageGet(chave: string) {
  return AsyncStorage.getItem(chave);
}

export async function storageSet(chave: string, valor: string) {
  await AsyncStorage.setItem(chave, valor);
}

export async function storageDelete(chave: string) {
  await AsyncStorage.removeItem(chave);
}
