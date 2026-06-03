import React, { useState } from 'react';
import {
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/contexts/AuthContext';
import { Botao, Campo } from '../src/components/ui';
import { notify } from '../src/components/notify';
import { extrairMensagemErro } from '../src/api/client';
import { cores } from '../src/theme';

export default function Register() {
  const { registrar } = useAuth();
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function aoRegistrar() {
    if (!nome || !email || senha.length < 6) {
      notify('Atenção', 'Preencha todos os campos (senha com 6+ caracteres).');
      return;
    }
    setCarregando(true);
    try {
      await registrar(nome.trim(), email.trim(), senha);
      router.replace('/filmes');
    } catch (e) {
      notify('Erro ao cadastrar', extrairMensagemErro(e));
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
        <Campo rotulo="Nome" placeholder="Seu nome" value={nome} onChangeText={setNome} />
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
          placeholder="Mínimo 6 caracteres"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
        />
        <Botao titulo="Cadastrar" onPress={aoRegistrar} carregando={carregando} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  scroll: { padding: 24, justifyContent: 'center', flexGrow: 1 },
});
