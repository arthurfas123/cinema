import { getDb } from './database';
import { IngressoLocal } from '../types';

export async function salvarIngressoLocal(ingresso: IngressoLocal) {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO ingressos_locais
     (localId, pedidoId, filmeTitulo, sessaoId, horario, sala, assentos, lanches, valorTotal, dataCompra, payload, sincronizado)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      ingresso.localId,
      ingresso.pedidoId,
      ingresso.filmeTitulo,
      ingresso.sessaoId,
      ingresso.horario,
      ingresso.sala,
      ingresso.assentos,
      ingresso.lanches,
      ingresso.valorTotal,
      ingresso.dataCompra,
      ingresso.payload,
      ingresso.sincronizado,
    ],
  );
}

export async function listarIngressosLocais(): Promise<IngressoLocal[]> {
  const db = await getDb();
  return db.getAllAsync<IngressoLocal>(
    'SELECT * FROM ingressos_locais ORDER BY dataCompra DESC',
  );
}

export async function buscarPorLocalId(localId: string): Promise<IngressoLocal | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<IngressoLocal>(
    'SELECT * FROM ingressos_locais WHERE localId = ?',
    [localId],
  );
  return row ?? null;
}

export async function listarPendentes(): Promise<IngressoLocal[]> {
  const db = await getDb();
  return db.getAllAsync<IngressoLocal>(
    'SELECT * FROM ingressos_locais WHERE sincronizado = 0',
  );
}

export async function marcarSincronizado(localId: string, pedidoId: number) {
  const db = await getDb();
  await db.runAsync(
    'UPDATE ingressos_locais SET sincronizado = 1, pedidoId = ? WHERE localId = ?',
    [pedidoId, localId],
  );
}

export async function removerIngressoLocal(localId: string) {
  const db = await getDb();
  await db.runAsync('DELETE FROM ingressos_locais WHERE localId = ?', [localId]);
}

export async function contarPendentes(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) as total FROM ingressos_locais WHERE sincronizado = 0',
  );
  return row?.total ?? 0;
}
