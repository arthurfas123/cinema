import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { listarLanches } from '../../src/api/catalog';
import { usePurchase } from '../../src/contexts/PurchaseContext';
import { LancheCombo } from '../../src/types';
import { Botao, Cartao } from '../../src/components/ui';
import { cores, formatarMoeda } from '../../src/theme';

export default function Lanches() {
  const router = useRouter();
  const { lanches, setLanches, totalAssentos, totalLanches } = usePurchase();
  const [combos, setCombos] = useState<LancheCombo[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setCombos(await listarLanches());
      } finally {
        setCarregando(false);
      }
    })();
  }, []);

  function qtdDe(id: number) {
    return lanches.find((l) => l.combo.id === id)?.qtd ?? 0;
  }

  function alterar(combo: LancheCombo, delta: number) {
    const atual = qtdDe(combo.id);
    const nova = Math.max(0, atual + delta);
    let lista = lanches.filter((l) => l.combo.id !== combo.id);
    if (nova > 0) lista = [...lista, { combo, qtd: nova }];
    setLanches(lista);
  }

  if (carregando) {
    return <ActivityIndicator size="large" color={cores.primaria} style={{ marginTop: 40 }} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={combos}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={
          <Text style={styles.intro}>Adicione lanches e combos ao seu pedido (opcional).</Text>
        }
        ListEmptyComponent={<Text style={styles.vazio}>Nenhum lanche cadastrado.</Text>}
        renderItem={({ item }) => {
          const qtd = qtdDe(item.id);
          return (
            <Cartao>
              <View style={styles.linha}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.nome}>{item.nome}</Text>
                  <Text style={styles.descricao}>{item.descricao}</Text>
                  <Text style={styles.preco}>{formatarMoeda(item.valorUnitario)}</Text>
                </View>
                <View style={styles.stepper}>
                  <TouchableOpacity style={styles.stepBtn} onPress={() => alterar(item, -1)}>
                    <Text style={styles.stepTexto}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtd}>{qtd}</Text>
                  <TouchableOpacity style={styles.stepBtn} onPress={() => alterar(item, 1)}>
                    <Text style={styles.stepTexto}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Cartao>
          );
        }}
      />

      <View style={styles.rodape}>
        <View>
          <Text style={styles.rodapeInfo}>
            Ingressos {formatarMoeda(totalAssentos())} · Lanches {formatarMoeda(totalLanches())}
          </Text>
          <Text style={styles.rodapeTotal}>{formatarMoeda(totalAssentos() + totalLanches())}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Botao titulo="Ir para pagamento" onPress={() => router.push('/compra/pagamento')} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  intro: { color: cores.textoSuave, marginBottom: 4 },
  vazio: { color: cores.textoSuave, textAlign: 'center', marginTop: 40 },
  linha: { flexDirection: 'row', alignItems: 'center' },
  nome: { color: cores.texto, fontSize: 16, fontWeight: '700' },
  descricao: { color: cores.textoSuave, fontSize: 13, marginVertical: 4 },
  preco: { color: cores.primaria, fontWeight: '700' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: cores.cartaoClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTexto: { color: cores.texto, fontSize: 20, fontWeight: '700' },
  qtd: { color: cores.texto, fontSize: 16, minWidth: 20, textAlign: 'center' },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  rodapeInfo: { color: cores.textoSuave, fontSize: 11, maxWidth: 170 },
  rodapeTotal: { color: cores.texto, fontSize: 18, fontWeight: '800' },
});
