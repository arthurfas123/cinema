import React, { useState } from 'react';
import {
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { solicitarRecuperacao, redefinirSenha } from '../src/api/auth';
import { Botao, Campo, Cartao } from '../src/components/ui';
import { notify } from '../src/components/notify';
import { extrairMensagemErro } from '../src/api/client';
import { cores } from '../src/theme';

export default function ForgotPassword() {
  const router = useRouter();
  const [etapa, setEtapa] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function solicitar() {
    if (!email) {
      notify('Atenção', 'Informe seu e-mail.');
      return;
    }
    setCarregando(true);
    try {
      const resp = await solicitarRecuperacao(email.trim());
      // Em produção o token chega por e-mail; aqui a API o devolve para fins didáticos.
      if (resp.token) setToken(resp.token);
      setEtapa(2);
      notify(
        'Token gerado',
        resp.token
          ? `Use este token para redefinir: ${resp.token}`
          : resp.mensagem,
      );
    } catch (e) {
      notify('Erro', extrairMensagemErro(e));
    } finally {
      setCarregando(false);
    }
  }

  async function redefinir() {
    if (!token || novaSenha.length < 6) {
      notify('Atenção', 'Informe o token e uma nova senha (6+ caracteres).');
      return;
    }
    setCarregando(true);
    try {
      await redefinirSenha(email.trim(), token.trim(), novaSenha);
      notify('Pronto!', 'Senha redefinida com sucesso.');
      router.replace('/login');
    } catch (e) {
      notify('Erro', extrairMensagemErro(e));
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
        {etapa === 1 ? (
          <>
            <Text style={styles.texto}>
              Informe o e-mail da sua conta para receber um token de recuperação.
            </Text>
            <Campo
              rotulo="E-mail"
              placeholder="seu@email.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <Botao titulo="Gerar token" onPress={solicitar} carregando={carregando} />
          </>
        ) : (
          <>
            <Cartao style={{ marginBottom: 16 }}>
              <Text style={styles.texto}>
                Digite o token recebido e a nova senha.
              </Text>
            </Cartao>
            <Campo rotulo="Token" placeholder="ex.: a1b2c3d4" value={token} onChangeText={setToken} />
            <Campo
              rotulo="Nova senha"
              placeholder="Mínimo 6 caracteres"
              secureTextEntry
              value={novaSenha}
              onChangeText={setNovaSenha}
            />
            <Botao titulo="Redefinir senha" onPress={redefinir} carregando={carregando} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  scroll: { padding: 24, justifyContent: 'center', flexGrow: 1 },
  texto: { color: cores.textoSuave, marginBottom: 16, lineHeight: 20 },
});
