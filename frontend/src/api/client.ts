import axios from 'axios';
import { storageGet } from '../storage/tokenStore';
import { API_URL, TOKEN_KEY } from '../config';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: {
    // Pula a página de aviso quando a API é exposta por túnel público
    // (localtunnel / ngrok), para a resposta vir como JSON e não HTML.
    'Bypass-Tunnel-Reminder': 'true',
    'ngrok-skip-browser-warning': 'true',
  },
});

// Interceptor que injeta o JWT em toda requisição autenticada
api.interceptors.request.use(async (config) => {
  const token = await storageGet(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normaliza mensagens de erro vindas do NestJS
export function extrairMensagemErro(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    const msg = erro.response?.data?.message;
    if (Array.isArray(msg)) return msg.join('\n');
    if (typeof msg === 'string') return msg;
    if (erro.code === 'ECONNABORTED') return 'Tempo de conexão esgotado.';
    if (!erro.response) return 'Não foi possível conectar à API. Verifique a URL e a rede.';
  }
  return 'Ocorreu um erro inesperado.';
}
