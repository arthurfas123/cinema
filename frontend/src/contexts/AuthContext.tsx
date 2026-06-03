import React, { createContext, useContext, useEffect, useState } from 'react';
import { storageGet, storageSet, storageDelete } from '../storage/tokenStore';
import { TOKEN_KEY, USER_KEY } from '../config';
import { Usuario, AuthResponse } from '../types';
import * as authApi from '../api/auth';

interface AuthContextData {
  usuario: Usuario | null;
  carregando: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  registrar: (nome: string, email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = await storageGet(TOKEN_KEY);
        const userJson = await storageGet(USER_KEY);
        if (token && userJson) {
          setUsuario(JSON.parse(userJson));
        }
      } finally {
        setCarregando(false);
      }
    })();
  }, []);

  async function persistir(resp: AuthResponse) {
    await storageSet(TOKEN_KEY, resp.token);
    await storageSet(USER_KEY, JSON.stringify(resp.usuario));
    setUsuario(resp.usuario);
  }

  async function entrar(email: string, senha: string) {
    const resp = await authApi.entrar(email, senha);
    await persistir(resp);
  }

  async function registrar(nome: string, email: string, senha: string) {
    const resp = await authApi.registrar(nome, email, senha);
    await persistir(resp);
  }

  async function sair() {
    await storageDelete(TOKEN_KEY);
    await storageDelete(USER_KEY);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, carregando, entrar, registrar, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
