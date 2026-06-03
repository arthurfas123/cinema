import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { usePurchase } from '../../src/contexts/PurchaseContext';
import { finalizarCompra } from '../../src/services/checkout';
import { Botao, Campo, Cartao } from '../../src/components/ui';
import { notify } from '../../src/components/notify';
import { cores, formatarMoeda } from '../../src/theme';

type Forma = 'cartao' | 'pix';

export default function Pagamento() {
  const router = useRouter();
  const { sessao, assentos, lanches, total, totalAssentos, totalLanches, limpar } =
    usePurchase();
  const [forma, setForma] = useState<Forma>('cartao');
  const [numero, setNumero] = useState('');
  const [nome, setNome] = useState('');
  const [validade, setValidade] = useState('');
  const [cvv, setCvv] = useState('');
  const [processando, setProcessando] = useState(false);

  if (!sessao) {
    return <Text style={styles.aviso}>Sessão não selecionada.</Text>;
  }

  function validarCartao() {
    if (forma === 'pix') return true;
    const faltando: string[] = [];
    if (numero.replace(/\D/g, '').length < 13) faltando.push('• Número do cartão (mín. 13 dígitos)');
    if (!nome.trim()) faltando.push('• Nome impresso');
    if (validade.replace(/\D/g, '').length < 4) faltando.push('• Validade (MM/AA)');
    if (cvv.replace(/\D/g, '').length < 3) faltando.push('• CVV (3 dígitos)');
    if (faltando.length) {
      notify('Dados do cartão incompletos', faltando.join('\n'));
      return false;
    }
    return true;
  }

  async function pagar() {
    if (!validarCartao()) return;
    setProcessando(true);
    try {
      // Simula a confirmação do pagamento (gateway fictício)
      await new Promise((r) => setTimeout(r, 1200));

      const resultado = await finalizarCompra(sessao!, assentos, lanches, total());
      limpar();
      router.replace({
        pathname: '/compra/comprovante',
        params: { localId: resultado.localId },
      });
    } catch (e) {
      notify('Erro', 'Não foi possível concluir a compra.');
    } finally {
      setProcessando(false);
    }
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Cartao style={{ marginBottom: 16 }}>
          <Text style={styles.resumoTitulo}>Resumo</Text>
          <Linha rotulo="Filme" valor={sessao.filme?.titulo ?? '—'} />
          <Linha rotulo="Assentos" valor={assentos.map((a) => a.codigo).join(', ')} />
          <Linha rotulo="Ingressos" valor={formatarMoeda(totalAssentos())} />
          <Linha rotulo="Lanches" valor={formatarMoeda(totalLanches())} />
          <View style={styles.divisor} />
          <Linha rotulo="Total" valor={formatarMoeda(total())} forte />
        </Cartao>

        <Text style={styles.secao}>Forma de pagamento</Text>
        <View style={styles.formas}>
          {(['cartao', 'pix'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.forma, forma === f && styles.formaAtiva]}
              onPress={() => setForma(f)}
            >
              <Text style={[styles.formaTexto, forma === f && styles.formaTextoAtivo]}>
                {f === 'cartao' ? '💳 Cartão' : '⚡ PIX'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {forma === 'cartao' ? (
          <View style={{ marginTop: 16 }}>
            <Campo
              rotulo="Número do cartão"
              placeholder="0000 0000 0000 0000"
              keyboardType="number-pad"
              value={numero}
              onChangeText={setNumero}
            />
            <Campo rotulo="Nome impresso" placeholder="Como no cartão" value={nome} onChangeText={setNome} />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Campo rotulo="Validade" placeholder="MM/AA" value={validade} onChangeText={setValidade} />
              </View>
              <View style={{ flex: 1 }}>
                <Campo rotulo="CVV" placeholder="123" keyboardType="number-pad" secureTextEntry value={cvv} onChangeText={setCvv} />
              </View>
            </View>
          </View>
        ) : (
          <Cartao style={{ marginTop: 16, alignItems: 'center' }}>
            <Text style={styles.pixEmoji}>🔳</Text>
            <Text style={styles.pixTexto}>
              Escaneie o QR Code no app do seu banco. A confirmação é automática.
            </Text>
          </Cartao>
        )}

        <View style={{ marginTop: 20 }}>
          <Botao
            titulo={`Pagar ${formatarMoeda(total())}`}
            onPress={pagar}
            carregando={processando}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function Linha({ rotulo, valor, forte }: { rotulo: string; valor: string; forte?: boolean }) {
  return (
    <View style={styles.linhaResumo}>
      <Text style={[styles.linhaRotulo, forte && styles.forte]}>{rotulo}</Text>
      <Text style={[styles.linhaValor, forte && styles.forte]}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  aviso: { color: cores.textoSuave, textAlign: 'center', marginTop: 40 },
  resumoTitulo: { color: cores.texto, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  linhaResumo: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 3 },
  linhaRotulo: { color: cores.textoSuave },
  linhaValor: { color: cores.texto },
  forte: { color: cores.primaria, fontWeight: '800', fontSize: 16 },
  divisor: { height: 1, backgroundColor: cores.borda, marginVertical: 8 },
  secao: { color: cores.texto, fontWeight: '700', fontSize: 15, marginBottom: 8 },
  formas: { flexDirection: 'row', gap: 12 },
  forma: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
  },
  formaAtiva: { borderColor: cores.primaria, backgroundColor: cores.primariaEscura },
  formaTexto: { color: cores.textoSuave, fontWeight: '700' },
  formaTextoAtivo: { color: '#fff' },
  pixEmoji: { fontSize: 60 },
  pixTexto: { color: cores.textoSuave, textAlign: 'center', marginTop: 8, lineHeight: 20 },
});
