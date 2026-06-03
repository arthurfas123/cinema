export interface Usuario {
  id: number;
  nome: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  usuario: Usuario;
}

export interface Genero {
  id: number;
  nome: string;
}

export interface Filme {
  id: number;
  titulo: string;
  sinopse?: string | null;
  classificacaoEtaria: string;
  duracao: number;
  elenco?: string | null;
  generoId: number;
  genero?: Genero;
}

export interface Sala {
  id: number;
  numero: number;
  capacidade: number;
}

export interface Sessao {
  id: number;
  horarioExibicao: string;
  valorIngresso: number;
  filmeId: number;
  salaId: number;
  filme?: Filme;
  sala?: Sala;
}

export interface Ingresso {
  id: number;
  tipo: string;
  valorPago: number;
  assento?: string | null;
  sessaoId: number;
  sessao?: Sessao;
}

export interface LancheCombo {
  id: number;
  nome: string;
  descricao: string;
  valorUnitario: number;
}

export interface Pedido {
  id: number;
  qtMesa: number;
  valorTotal: number;
  dataHora: string;
  ingressos?: unknown[];
  lanches?: unknown[];
}

// Tipo do assento escolhido no fluxo de compra (antes de virar Ingresso no backend)
export interface AssentoEscolhido {
  codigo: string; // ex.: "A5"
  tipo: 'Inteira' | 'Meia';
  valor: number;
}

// Ingresso persistido localmente (SQLite) com estado de sincronização
export interface IngressoLocal {
  localId: string;
  pedidoId: number | null;
  filmeTitulo: string;
  sessaoId: number;
  horario: string;
  sala: string;
  assentos: string;
  lanches: string;
  valorTotal: number;
  dataCompra: string;
  payload: string; // JSON: PedidoPayload, para recriar no backend quando offline
  sincronizado: number; // 0 = pendente, 1 = sincronizado
}

// Dados crus necessários para (re)criar o pedido no backend
export interface PedidoPayload {
  sessaoId: number;
  qtMesa: number;
  ingressos: { tipo: 'Inteira' | 'Meia'; valorPago: number; assento: string }[];
  lancheIds: number[];
}
