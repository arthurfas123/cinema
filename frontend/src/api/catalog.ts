import { api } from './client';
import { Filme, Sessao, LancheCombo, Ingresso, Pedido, PedidoPayload } from '../types';

export async function listarFilmes() {
  const { data } = await api.get<Filme[]>('/filme');
  return data;
}

export async function listarSessoes() {
  const { data } = await api.get<Sessao[]>('/sessao');
  return data;
}

export async function buscarSessao(id: number) {
  const { data } = await api.get<Sessao>(`/sessao/${id}`);
  return data;
}

export async function listarLanches() {
  const { data } = await api.get<LancheCombo[]>('/lanche-combo');
  return data;
}

export async function listarIngressosDaSessao(sessaoId: number) {
  const { data } = await api.get<Ingresso[]>('/ingresso', { params: { sessaoId } });
  return data;
}

/**
 * Cria o pedido completo num único endpoint atômico (sessão + assentos +
 * lanches numa transação). Substitui o antigo fluxo em duas etapas.
 */
export async function criarPedido(payload: PedidoPayload) {
  const { data } = await api.post<Pedido>('/pedido', payload);
  return data;
}
