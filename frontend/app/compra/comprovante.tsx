import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { buscarPorLocalId } from '../../src/db/ticketsRepo';
import { IngressoLocal } from '../../src/types';
import { Botao, Cartao } from '../../src/components/ui';
import { cores, formatarMoeda, formatarDataHora } from '../../src/theme';

export default function Comprovante() {
  const { localId, origem } = useLocalSearchParams<{ localId: string; origem?: string }>();
  const router = useRouter();
  const daLista = origem === 'lista';
  const [ingresso, setIngresso] = useState<IngressoLocal | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    (async () => {
      if (localId) setIngresso(await buscarPorLocalId(localId));
      setCarregando(false);
    })();
  }, [localId]);

  if (carregando) {
    return <ActivityIndicator size="large" color={cores.primaria} style={{ marginTop: 40 }} />;
  }

  if (!ingresso) {
    return <Text style={styles.aviso}>Comprovante não encontrado.</Text>;
  }

  const sincronizado = ingresso.sincronizado === 1;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerBackVisible: daLista }} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.check}>{daLista ? '🎟️' : '✅'}</Text>
        <Text style={styles.titulo}>{daLista ? 'Seu ingresso' : 'Compra confirmada!'}</Text>

        <Cartao style={styles.ticket}>
          <Text style={styles.filme}>{ingresso.filmeTitulo}</Text>
          <View style={styles.tracejado} />

          <Linha rotulo="Data/Hora da sessão" valor={formatarDataHora(ingresso.horario)} />
          <Linha rotulo="Sala" valor={ingresso.sala} />
          <Linha rotulo="Assentos" valor={ingresso.assentos} />
          <Linha rotulo="Lanches" valor={ingresso.lanches} />
          <Linha rotulo="Comprado em" valor={formatarDataHora(ingresso.dataCompra)} />

          <View style={styles.tracejado} />
          <View style={styles.totalLinha}>
            <Text style={styles.totalRotulo}>TOTAL PAGO</Text>
            <Text style={styles.totalValor}>{formatarMoeda(ingresso.valorTotal)}</Text>
          </View>

          <View style={styles.codigo}>
            <Text style={styles.codigoTexto}>
              {ingresso.pedidoId ? `PEDIDO #${ingresso.pedidoId}` : `LOCAL ${ingresso.localId.slice(-6)}`}
            </Text>
          </View>

          <Text style={[styles.status, sincronizado ? styles.statusOk : styles.statusPend]}>
            {sincronizado
              ? '● Sincronizado com o servidor'
              : '● Salvo localmente — será sincronizado quando houver conexão'}
          </Text>
        </Cartao>

        <View style={{ gap: 10, marginTop: 8 }}>
          <Botao titulo="Ver meus ingressos" onPress={() => router.replace('/ingressos')} />
          <Botao
            titulo="Voltar aos filmes"
            variante="secundaria"
            onPress={() => router.replace('/filmes')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={styles.linha}>
      <Text style={styles.linhaRotulo}>{rotulo}</Text>
      <Text style={styles.linhaValor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  aviso: { color: cores.textoSuave, textAlign: 'center', marginTop: 40 },
  check: { fontSize: 56, textAlign: 'center' },
  titulo: { color: cores.texto, fontSize: 22, fontWeight: '800', textAlign: 'center', marginBottom: 16 },
  ticket: { marginBottom: 20 },
  filme: { color: cores.texto, fontSize: 20, fontWeight: '800', textAlign: 'center' },
  tracejado: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: cores.borda,
    marginVertical: 12,
  },
  linha: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4, gap: 12 },
  linhaRotulo: { color: cores.textoSuave, flexShrink: 0 },
  linhaValor: { color: cores.texto, flex: 1, textAlign: 'right' },
  totalLinha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalRotulo: { color: cores.textoSuave, letterSpacing: 1 },
  totalValor: { color: cores.primaria, fontSize: 22, fontWeight: '900' },
  codigo: {
    backgroundColor: cores.cartaoClaro,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 14,
  },
  codigoTexto: { color: cores.texto, letterSpacing: 2, fontWeight: '700' },
  status: { textAlign: 'center', marginTop: 12, fontSize: 12 },
  statusOk: { color: cores.sucesso },
  statusPend: { color: cores.aviso },
});
