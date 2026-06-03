import React from 'react';
import {
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
  ViewProps,
} from 'react-native';
import { cores } from '../theme';

export function Botao({
  titulo,
  onPress,
  carregando,
  variante = 'primaria',
  disabled,
}: {
  titulo: string;
  onPress: () => void;
  carregando?: boolean;
  variante?: 'primaria' | 'secundaria';
  disabled?: boolean;
}) {
  const inativo = disabled || carregando;
  return (
    <TouchableOpacity
      style={[
        styles.botao,
        variante === 'secundaria' && styles.botaoSecundario,
        inativo && styles.botaoInativo,
      ]}
      onPress={onPress}
      disabled={inativo}
      activeOpacity={0.8}
    >
      {carregando ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.botaoTexto}>{titulo}</Text>
      )}
    </TouchableOpacity>
  );
}

export function Campo(props: TextInputProps & { rotulo?: string }) {
  const { rotulo, ...rest } = props;
  return (
    <View style={{ marginBottom: 14 }}>
      {rotulo ? <Text style={styles.rotulo}>{rotulo}</Text> : null}
      <TextInput
        placeholderTextColor={cores.textoSuave}
        style={styles.campo}
        {...rest}
      />
    </View>
  );
}

export function Cartao({ style, children, ...rest }: ViewProps) {
  return (
    <View style={[styles.cartao, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  botao: {
    backgroundColor: cores.primaria,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  botaoSecundario: {
    backgroundColor: cores.cartaoClaro,
  },
  botaoInativo: {
    opacity: 0.5,
  },
  botaoTexto: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  rotulo: {
    color: cores.textoSuave,
    marginBottom: 6,
    fontSize: 13,
  },
  campo: {
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: cores.texto,
    fontSize: 16,
  },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: cores.borda,
  },
});
