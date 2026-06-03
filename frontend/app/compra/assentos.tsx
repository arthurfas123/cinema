import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { listarIngressosDaSessao } from '../../src/api/catalog';
import { usePurchase } from '../../src/contexts/PurchaseContext';
import { AssentoEscolhido } from '../../src/types';
import { Botao } from '../../src/components/ui';
import { notify } from '../../src/components/notify';
import { cores, formatarMoeda } from '../../src/theme';

const COLUNAS = 8;
const LETRAS = 'ABCDEFGHIJKLMNOPQRST';

export default function Assentos() {
  const router = useRouter();
  const { sessao, assentos, setAssentos } = usePurchase();
  const [ocupados, setOcupados] = useState<string[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [tipo, setTipo] = useState<'Inteira' | 'Meia'>('Inteira');

  const capacidade = sessao?.sala?.capacidade ?? 40;
  const valorBase = sessao?.valorIngresso ?? 0;

  useEffect(() => {
    if (!sessao) return;
    (async () => {
      try {
        const ingressos = await listarIngressosDaSessao(sessao.id);
        setOcupados(ingressos.map((i) => i.assento).filter(Boolean) as string[]);
      } catch {
        // se falhar, segue sem marcar ocupados (offline)
      } finally {
        setCarregando(false);
      }
    })();
  }, [sessao]);

  const codigos = useMemo(() => {
    const lista: string[] = [];
    for (let i = 0; i < capacidade; i++) {
      const linha = LETRAS[Math.floor(i / COLUNAS)];
      const coluna = (i % COLUNAS) + 1;
      lista.push(`${linha}${coluna}`);
    }
    return lista;
  }, [capacidade]);

  function selecionado(codigo: string) {
    return assentos.some((a) => a.codigo === codigo);
  }

  function alternar(codigo: string) {
    if (ocupados.includes(codigo)) return;
    if (selecionado(codigo)) {
      setAssentos(assentos.filter((a) => a.codigo !== codigo));
    } else {
      const valor = tipo === 'Meia' ? valorBase / 2 : valorBase;
      const novo: AssentoEscolhido = { codigo, tipo, valor };
      setAssentos([...assentos, novo]);
    }
  }

  function continuar() {
    if (assentos.length === 0) {
      notify('Atenção', 'Selecione pelo menos um assento.');
      return;
    }
    router.push('/compra/lanches');
  }

  if (!sessao) {
    return <Text style={styles.aviso}>Nenhuma sessão selecionada.</Text>;
  }

  if (carregando) {
    return <ActivityIndicator size="large" color={cores.primaria} style={{ marginTop: 40 }} />;
  }

  const total = assentos.reduce((s, a) => s + a.valor, 0);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.tela}>TELA</Text>
        <View style={styles.barraTela} />

        <View style={styles.tipoBox}>
          <Text style={styles.tipoRotulo}>Tipo do próximo assento:</Text>
          <View style={styles.tipoBtns}>
            {(['Inteira', 'Meia'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.tipoBtn, tipo === t && styles.tipoBtnAtivo]}
                onPress={() => setTipo(t)}
              >
                <Text style={[styles.tipoBtnTexto, tipo === t && styles.tipoBtnTextoAtivo]}>
                  {t} {t === 'Meia' ? `(${formatarMoeda(valorBase / 2)})` : `(${formatarMoeda(valorBase)})`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.grade}>
          {codigos.map((codigo) => {
            const ocupado = ocupados.includes(codigo);
            const sel = selecionado(codigo);
            return (
              <TouchableOpacity
                key={codigo}
                disabled={ocupado}
                onPress={() => alternar(codigo)}
                style={[
                  styles.assento,
                  ocupado && styles.ocupado,
                  sel && styles.selecionado,
                ]}
              >
                <Text style={[styles.assentoTexto, ocupado && styles.assentoTextoOcupado]}>
                  {codigo}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.legenda}>
          <View style={styles.legItem}>
            <View style={[styles.bolinha, { backgroundColor: cores.cartaoClaro }]} />
            <Text style={styles.legTexto}>Livre</Text>
          </View>
          <View style={styles.legItem}>
            <View style={[styles.bolinha, { backgroundColor: cores.primaria }]} />
            <Text style={styles.legTexto}>Selecionado</Text>
          </View>
          <View style={styles.legItem}>
            <View style={[styles.bolinha, { backgroundColor: '#444' }]} />
            <Text style={styles.legTexto}>Ocupado</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.rodape}>
        <View>
          <Text style={styles.rodapeInfo}>
            {assentos.length} assento(s): {assentos.map((a) => a.codigo).join(', ') || '—'}
          </Text>
          <Text style={styles.rodapeTotal}>{formatarMoeda(total)}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Botao titulo="Continuar" onPress={continuar} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  aviso: { color: cores.textoSuave, textAlign: 'center', marginTop: 40 },
  tela: { color: cores.textoSuave, textAlign: 'center', letterSpacing: 6, fontSize: 12 },
  barraTela: {
    height: 4,
    backgroundColor: cores.primaria,
    borderRadius: 4,
    marginVertical: 8,
    opacity: 0.7,
  },
  tipoBox: { marginVertical: 12 },
  tipoRotulo: { color: cores.textoSuave, marginBottom: 8 },
  tipoBtns: { flexDirection: 'row', gap: 10 },
  tipoBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
  },
  tipoBtnAtivo: { backgroundColor: cores.primariaEscura, borderColor: cores.primaria },
  tipoBtnTexto: { color: cores.textoSuave, fontSize: 12, fontWeight: '600' },
  tipoBtnTextoAtivo: { color: '#fff' },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginTop: 8,
  },
  assento: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: cores.cartaoClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selecionado: { backgroundColor: cores.primaria },
  ocupado: { backgroundColor: '#444' },
  assentoTexto: { color: cores.texto, fontSize: 10, fontWeight: '600' },
  assentoTextoOcupado: { color: '#777' },
  legenda: { flexDirection: 'row', justifyContent: 'center', gap: 18, marginTop: 20 },
  legItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bolinha: { width: 14, height: 14, borderRadius: 4 },
  legTexto: { color: cores.textoSuave, fontSize: 12 },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  rodapeInfo: { color: cores.textoSuave, fontSize: 12, maxWidth: 180 },
  rodapeTotal: { color: cores.texto, fontSize: 18, fontWeight: '800' },
});
