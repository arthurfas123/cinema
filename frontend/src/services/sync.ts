import { listarPendentes, marcarSincronizado } from '../db/ticketsRepo';
import { criarPedido } from '../api/catalog';
import { extrairMensagemErro } from '../api/client';
import { PedidoPayload } from '../types';

export interface ResultadoSync {
  sincronizados: number;
  falhas: number;
  erros: string[];
}

/**
 * Sincroniza com o backend os ingressos comprados offline (sincronizado = 0).
 * Para cada pendência recria os ingressos e o pedido na Cinema API e,
 * em caso de sucesso, marca o registro local como sincronizado.
 */
export async function sincronizarPendentes(): Promise<ResultadoSync> {
  const pendentes = await listarPendentes();
  let sincronizados = 0;
  let falhas = 0;
  const erros: string[] = [];

  for (const pendente of pendentes) {
    try {
      const payload = JSON.parse(pendente.payload) as PedidoPayload;

      // Endpoint atômico: recria ingressos + pedido numa transação só.
      const pedido = await criarPedido(payload);

      await marcarSincronizado(pendente.localId, pedido.id);
      sincronizados++;
    } catch (e) {
      falhas++;
      const msg = extrairMensagemErro(e);
      console.error('Falha ao sincronizar', pendente.localId, msg, e);
      erros.push(`${pendente.filmeTitulo}: ${msg}`);
    }
  }

  return { sincronizados, falhas, erros };
}
