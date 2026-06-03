import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useAuth } from '../src/contexts/AuthContext';
import { Botao, Campo } from '../src/components/ui';
import { notify } from '../src/components/notify';
import { extrairMensagemErro } from '../src/api/client';
import { cores } from '../src/theme';

export default function Login() {
  const { entrar } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function aoEntrar() {
    if (!email || !senha) {
      notify('Atenção', 'Preencha e-mail e senha.');
      return;
    }
    setCarregando(true);
    try {
      await entrar(email.trim(), senha);
      router.replace('/filmes');
    } catch (e) {
      notify('Erro ao entrar', extrairMensagemErro(e));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>🎬 CINEMA</Text>
        <Text style={styles.subtitulo}>Entre para comprar seus ingressos</Text>

        <Campo
          rotulo="E-mail"
          placeholder="seu@email.com"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <Campo
          rotulo="Senha"
          placeholder="••••••••"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
        />

        <Botao titulo="Entrar" onPress={aoEntrar} carregando={carregando} />

        <Link href="/forgot-password" style={styles.link}>
          Esqueci minha senha
        </Link>
        <Link href="/register" style={styles.link}>
          Não tem conta? <Text style={styles.linkForte}>Cadastre-se</Text>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  scroll: { padding: 24, justifyContent: 'center', flexGrow: 1 },
  logo: {
    fontSize: 40,
    fontWeight: '900',
    color: cores.primaria,
    textAlign: 'center',
  },
  subtitulo: {
    color: cores.textoSuave,
    textAlign: 'center',
    marginBottom: 32,
    marginTop: 4,
  },
  link: { color: cores.textoSuave, textAlign: 'center', marginTop: 18 },
  linkForte: { color: cores.primaria, fontWeight: '700' },
});
