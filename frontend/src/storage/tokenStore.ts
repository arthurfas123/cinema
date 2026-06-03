// Armazenamento seguro do token/JWT no CELULAR (expo-secure-store).
// No navegador o Metro usa tokenStore.web.ts (AsyncStorage), pois o
// SecureStore não é suportado na web.
import * as SecureStore from 'expo-secure-store';

export async function storageGet(chave: string) {
  return SecureStore.getItemAsync(chave);
}

export async function storageSet(chave: string, valor: string) {
  await SecureStore.setItemAsync(chave, valor);
}

export async function storageDelete(chave: string) {
  await SecureStore.deleteItemAsync(chave);
}
