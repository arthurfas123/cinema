import { api } from './client';
import { AuthResponse } from '../types';

export async function registrar(nome: string, email: string, senha: string) {
  const { data } = await api.post<AuthResponse>('/auth/register', { nome, email, senha });
  return data;
}

export async function entrar(email: string, senha: string) {
  const { data } = await api.post<AuthResponse>('/auth/login', { email, senha });
  return data;
}

export async function solicitarRecuperacao(email: string) {
  const { data } = await api.post<{ mensagem: string; token?: string }>(
    '/auth/forgot-password',
    { email },
  );
  return data;
}

export async function redefinirSenha(email: string, token: string, novaSenha: string) {
  const { data } = await api.post<{ mensagem: string }>('/auth/reset-password', {
    email,
    token,
    novaSenha,
  });
  return data;
}
