// Implementação de armazenamento local para WEB.
// O expo-sqlite não tem módulo nativo no navegador, então na web usamos
// AsyncStorage (que no web é baseado em localStorage). O Metro seleciona
// automaticamente este arquivo (.web.ts) ao rodar no navegador; no celular
// é usado o ticketsRepo.ts (SQLite).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IngressoLocal } from '../types';

const CHAVE = 'ingressos_locais';

async function lerTodos(): Promise<IngressoLocal[]> {
  const json = await AsyncStorage.getItem(CHAVE);
  return json ? (JSON.parse(json) as IngressoLocal[]) : [];
}

async function gravarTodos(lista: IngressoLocal[]) {
  await AsyncStorage.setItem(CHAVE, JSON.stringify(lista));
}

export async function salvarIngressoLocal(ingresso: IngressoLocal) {
  const lista = await lerTodos();
  const idx = lista.findIndex((i) => i.localId === ingresso.localId);
  if (idx >= 0) lista[idx] = ingresso;
  else lista.push(ingresso);
  await gravarTodos(lista);
}

export async function buscarPorLocalId(localId: string): Promise<IngressoLocal | null> {
  const lista = await lerTodos();
  return lista.find((i) => i.localId === localId) ?? null;
}

export async function listarIngressosLocais(): Promise<IngressoLocal[]> {
  const lista = await lerTodos();
  return lista.sort((a, b) => b.dataCompra.localeCompare(a.dataCompra));
}

export async function listarPendentes(): Promise<IngressoLocal[]> {
  return (await lerTodos()).filter((i) => i.sincronizado === 0);
}

export async function marcarSincronizado(localId: string, pedidoId: number) {
  const lista = await lerTodos();
  const item = lista.find((i) => i.localId === localId);
  if (item) {
    item.sincronizado = 1;
    item.pedidoId = pedidoId;
    await gravarTodos(lista);
  }
}

export async function removerIngressoLocal(localId: string) {
  const lista = await lerTodos();
  await gravarTodos(lista.filter((i) => i.localId !== localId));
}

export async function contarPendentes(): Promise<number> {
  return (await lerTodos()).filter((i) => i.sincronizado === 0).length;
}
