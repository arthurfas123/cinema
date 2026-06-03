import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useRouter, Stack } from 'expo-router';
import { listarFilmes } from '../src/api/catalog';
import { extrairMensagemErro } from '../src/api/client';
import { useAuth } from '../src/contexts/AuthContext';
import { Filme } from '../src/types';
import { Cartao } from '../src/components/ui';
import { cores } from '../src/theme';

export default function Filmes() {
  const router = useRouter();
  const { sair, usuario } = useAuth();
  const [filmes, setFilmes] = useState<Filme[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setErro(null);
    try {
      setFilmes(await listarFilmes());
    } catch (e) {
      setErro(extrairMensagemErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <TouchableOpacity onPress={() => router.push('/ingressos')} style={{ marginRight: 12 }}>
              <Text style={styles.acaoHeader}>🎟️ Meus</Text>
            </TouchableOpacity>
          ),
          headerLeft: () => (
            <TouchableOpacity onPress={sair} style={{ marginLeft: 4 }}>
              <Text style={styles.acaoHeader}>Sair</Text>
            </TouchableOpacity>
          ),
        }}
      />

      {usuario ? <Text style={styles.ola}>Olá, {usuario.nome.split(' ')[0]} 👋</Text> : null}

      {carregando ? (
        <ActivityIndicator size="large" color={cores.primaria} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filmes}
          keyExtractor={(item) => String(item.id)}
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={carregar} tintColor={cores.primaria} />
          }
          ListEmptyComponent={
            <Text style={styles.vazio}>
              {erro ?? 'Nenhum filme em cartaz no momento.'}
            </Text>
          }
          contentContainerStyle={{ padding: 16, gap: 12 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push({ pathname: '/sessoes', params: { filmeId: item.id } })}
            >
              <Cartao>
                <Text style={styles.titulo}>{item.titulo}</Text>
                <View style={styles.tags}>
                  {item.genero ? <Text style={styles.tag}>{item.genero.nome}</Text> : null}
                  <Text style={styles.tag}>{item.classificacaoEtaria}</Text>
                  <Text style={styles.tag}>{item.duracao} min</Text>
                </View>
                {item.sinopse ? (
                  <Text style={styles.sinopse} numberOfLines={3}>
                    {item.sinopse}
                  </Text>
                ) : null}
                <Text style={styles.verSessoes}>Ver sessões →</Text>
              </Cartao>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  ola: { color: cores.texto, fontSize: 16, paddingHorizontal: 16, paddingTop: 12 },
  acaoHeader: { color: cores.primaria, fontWeight: '700', fontSize: 15 },
  titulo: { color: cores.texto, fontSize: 18, fontWeight: '700' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 8 },
  tag: {
    color: cores.textoSuave,
    backgroundColor: cores.cartaoClaro,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    fontSize: 12,
    overflow: 'hidden',
  },
  sinopse: { color: cores.textoSuave, lineHeight: 19 },
  verSessoes: { color: cores.primaria, fontWeight: '700', marginTop: 10 },
  vazio: { color: cores.textoSuave, textAlign: 'center', marginTop: 40 },
});
