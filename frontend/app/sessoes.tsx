import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { listarSessoes } from '../src/api/catalog';
import { extrairMensagemErro } from '../src/api/client';
import { usePurchase } from '../src/contexts/PurchaseContext';
import { Sessao } from '../src/types';
import { Cartao } from '../src/components/ui';
import { cores, formatarMoeda, formatarDataHora } from '../src/theme';

export default function Sessoes() {
  const { filmeId } = useLocalSearchParams<{ filmeId?: string }>();
  const router = useRouter();
  const { iniciar } = usePurchase();
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setErro(null);
    try {
      let dados = await listarSessoes();
      if (filmeId) dados = dados.filter((s) => s.filmeId === Number(filmeId));
      // ordena por horário
      dados.sort((a, b) => +new Date(a.horarioExibicao) - +new Date(b.horarioExibicao));
      setSessoes(dados);
    } catch (e) {
      setErro(extrairMensagemErro(e));
    } finally {
      setCarregando(false);
    }
  }, [filmeId]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  function escolher(sessao: Sessao) {
    iniciar(sessao);
    router.push('/compra/assentos');
  }

  if (carregando) {
    return <ActivityIndicator size="large" color={cores.primaria} style={{ marginTop: 40 }} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={sessoes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListEmptyComponent={
          <Text style={styles.vazio}>{erro ?? 'Nenhuma sessão disponível para este filme.'}</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity activeOpacity={0.85} onPress={() => escolher(item)}>
            <Cartao>
              {item.filme ? <Text style={styles.filme}>{item.filme.titulo}</Text> : null}
              <Text style={styles.horario}>{formatarDataHora(item.horarioExibicao)}</Text>
              <View style={styles.linha}>
                <Text style={styles.info}>
                  🏛️ Sala {item.sala?.numero ?? item.salaId}
                </Text>
                <Text style={styles.preco}>{formatarMoeda(item.valorIngresso)}</Text>
              </View>
            </Cartao>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  filme: { color: cores.texto, fontSize: 16, fontWeight: '700', marginBottom: 4 },
  horario: { color: cores.texto, fontSize: 15 },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  info: { color: cores.textoSuave },
  preco: { color: cores.primaria, fontWeight: '800', fontSize: 16 },
  vazio: { color: cores.textoSuave, textAlign: 'center', marginTop: 40 },
});
