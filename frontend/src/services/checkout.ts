import { criarPedido } from '../api/catalog';
import { salvarIngressoLocal } from '../db/ticketsRepo';
import {
  Sessao,
  AssentoEscolhido,
  LancheCombo,
  PedidoPayload,
  IngressoLocal,
} from '../types';

export interface ResultadoCheckout {
  localId: string;
  pedidoId: number | null;
  sincronizado: boolean;
}

interface ItemLanche {
  combo: LancheCombo;
  qtd: number;
}

/**
 * Finaliza a compra:
 *  - tenta criar os ingressos e o pedido na Cinema API (rota protegida por JWT);
 *  - salva o comprovante no banco local (SQLite) em qualquer caso;
 *  - se a rede falhar, guarda como pendente (sincronizado = 0) para o DB Sync posterior.
 */
export async function finalizarCompra(
  sessao: Sessao,
  assentos: AssentoEscolhido[],
  lanches: ItemLanche[],
  total: number,
): Promise<ResultadoCheckout> {
  const localId = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  const qtMesa = Math.max(1, assentos.length);

  // comboIds distintos (a tabela PedidoLanche tem PK composta, sem duplicar combo)
  const lancheIds = Array.from(new Set(lanches.map((l) => l.combo.id)));

  const payload: PedidoPayload = {
    sessaoId: sessao.id,
    qtMesa,
    ingressos: assentos.map((a) => ({
      tipo: a.tipo,
      valorPago: a.valor,
      assento: a.codigo,
    })),
    lancheIds,
  };

  const base: IngressoLocal = {
    localId,
    pedidoId: null,
    filmeTitulo: sessao.filme?.titulo ?? 'Filme',
    sessaoId: sessao.id,
    horario: sessao.horarioExibicao,
    sala: String(sessao.sala?.numero ?? sessao.salaId),
    assentos: assentos.map((a) => `${a.codigo} (${a.tipo})`).join(', '),
    lanches:
      lanches.map((l) => `${l.qtd}x ${l.combo.nome}`).join(', ') || 'Sem lanches',
    valorTotal: total,
    dataCompra: new Date().toISOString(),
    payload: JSON.stringify(payload),
    sincronizado: 0,
  };

  try {
    // Endpoint atômico: cria ingressos + pedido numa transação só.
    const pedido = await criarPedido(payload);

    await salvarIngressoLocal({ ...base, pedidoId: pedido.id, sincronizado: 1 });
    return { localId, pedidoId: pedido.id, sincronizado: true };
  } catch {
    // offline ou erro de rede: guarda localmente para sincronizar depois
    await salvarIngressoLocal(base);
    return { localId, pedidoId: null, sincronizado: false };
  }
}
