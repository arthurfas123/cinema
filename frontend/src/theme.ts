export const cores = {
  fundo: '#0d0d1a',
  cartao: '#1b1b2f',
  cartaoClaro: '#262645',
  primaria: '#e50914',
  primariaEscura: '#b00710',
  texto: '#f5f5f7',
  textoSuave: '#a0a0b8',
  borda: '#33334d',
  sucesso: '#2ecc71',
  aviso: '#f1c40f',
};

export function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatarDataHora(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
