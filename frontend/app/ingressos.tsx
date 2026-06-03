import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  listarIngressosLocais,
  contarPendentes,
  removerIngressoLocal,
} from '../src/db/ticketsRepo';
import { sincronizarPendentes } from '../src/services/sync';
import { notify, confirmar } from '../src/components/notify';
import { IngressoLocal } from '../src/types';
import { Botao, Cartao } from '../src/components/ui';
import { cores, formatarMoeda, formatarDataHora } from '../src/theme';

export default function Ingressos() {
  const router = useRouter();
  const [ingressos, setIngressos] = useState<IngressoLocal[]>([]);
  const [pendentes, setPendentes] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [sincronizando, setSincronizando] = useState(false);

  const carregar = useCallback(async () => {
    setIngressos(await listarIngressosLocais());
    setPendentes(await contarPendentes());
    setCarregando(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  async function sincronizar() {
    setSincronizando(true);
    try {
      const r = await sincronizarPendentes();
      await carregar();
      if (r.sincronizados === 0 && r.falhas === 0) {
        notify('Sincronização', 'Nada para sincronizar.');
      } else if (r.falhas > 0) {
        const detalhe = r.erros.join('\n');
        notify(
          `Sincronizados: ${r.sincronizados} · Falhas: ${r.falhas}`,
          detalhe || 'Verifique se a API está rodando e acessível.',
        );
      } else {
        notify('Pronto!', `${r.sincronizados} ingresso(s) sincronizado(s).`);
      }
    } catch (e) {
      notify('Erro na sincronização', String(e));
    } finally {
      setSincronizando(false);
    }
  }

  function abrirComprovante(item: IngressoLocal) {
    router.push({
      pathname: '/compra/comprovante',
      params: { localId: item.localId, origem: 'lista' },
    });
  }

  async function descartar(item: IngressoLocal) {
    const ok = await confirmar(
      'Descartar ingresso?',
      `Remove "${item.filmeTitulo}" da sua lista local. Use para limpar uma pendência que não sincroniza.`,
    );
    if (!ok) return;
    await removerIngressoLocal(item.localId);
    await carregar();
  }

  if (carregando) {
    return <ActivityIndicator size="large" color={cores.primaria} style={{ marginTop: 40 }} />;
  }

  return (
    <View style={styles.container}>
      {pendentes > 0 ? (
        <View style={styles.barraSync}>
          <Text style={styles.barraTexto}>
            {pendentes} ingresso(s) aguardando sincronização
          </Text>
          <Botao
            titulo={sincronizando ? 'Sincronizando...' : 'Sincronizar agora'}
            onPress={sincronizar}
            carregando={sincronizando}
          />
        </View>
      ) : null}

      <FlatList
        data={ingressos}
        keyExtractor={(item) => item.localId}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListEmptyComponent={
          <Text style={styles.vazio}>
            Você ainda não comprou ingressos.{'\n'}Escolha um filme para começar!
          </Text>
        }
        renderItem={({ item }) => {
          const sincronizado = item.sincronizado === 1;
          return (
            <TouchableOpacity activeOpacity={0.85} onPress={() => abrirComprovante(item)}>
            <Cartao>
              <View style={styles.topo}>
                <Text style={styles.filme}>{item.filmeTitulo}</Text>
                <View style={[styles.badge, sincronizado ? styles.badgeOk : styles.badgePend]}>
                  <Text style={styles.badgeTexto}>{sincronizado ? 'Sincronizado' : 'Pendente'}</Text>
                </View>
              </View>
              <Text style={styles.info}>📅 {formatarDataHora(item.horario)}</Text>
              <Text style={styles.info}>🏛️ Sala {item.sala}</Text>
              <Text style={styles.info}>💺 {item.assentos}</Text>
              <Text style={styles.info}>🍿 {item.lanches}</Text>
              <View style={styles.rodapeCard}>
                <Text style={styles.codigo}>
                  {item.pedidoId ? `Pedido #${item.pedidoId}` : `Local ${item.localId.slice(-6)}`}
                </Text>
                <Text style={styles.total}>{formatarMoeda(item.valorTotal)}</Text>
              </View>
              <Text style={styles.verComprovante}>Toque para ver o comprovante ›</Text>
              {!sincronizado ? (
                <TouchableOpacity style={styles.descartar} onPress={() => descartar(item)}>
                  <Text style={styles.descartarTexto}>🗑️ Descartar</Text>
                </TouchableOpacity>
              ) : null}
            </Cartao>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  barraSync: {
    backgroundColor: cores.cartao,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: cores.borda,
    gap: 8,
  },
  barraTexto: { color: cores.aviso, fontWeight: '600' },
  vazio: { color: cores.textoSuave, textAlign: 'center', marginTop: 50, lineHeight: 22 },
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  filme: { color: cores.texto, fontSize: 17, fontWeight: '700', flex: 1, paddingRight: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeOk: { backgroundColor: '#1e3a2a' },
  badgePend: { backgroundColor: '#3a341e' },
  badgeTexto: { color: cores.texto, fontSize: 11, fontWeight: '700' },
  info: { color: cores.textoSuave, marginVertical: 2 },
  rodapeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    paddingTop: 10,
  },
  codigo: { color: cores.textoSuave, fontSize: 12 },
  total: { color: cores.primaria, fontSize: 18, fontWeight: '800' },
  verComprovante: {
    color: cores.primaria,
    fontSize: 12,
    textAlign: 'right',
    marginTop: 8,
    fontWeight: '600',
  },
  descartar: {
    marginTop: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: cores.cartaoClaro,
    alignItems: 'center',
  },
  descartarTexto: { color: cores.textoSuave, fontWeight: '600', fontSize: 13 },
});
