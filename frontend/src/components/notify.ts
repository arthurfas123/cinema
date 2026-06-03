import { Alert, Platform } from 'react-native';

// Aviso simples que funciona tanto no celular (Alert) quanto na web (window.alert).
// O Alert do React Native não é implementado no navegador, por isso o split.
export function notify(titulo: string, mensagem?: string) {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    window.alert(mensagem ? `${titulo}\n\n${mensagem}` : titulo);
  } else {
    Alert.alert(titulo, mensagem);
  }
}

// Confirmação (sim/não) multiplataforma. Resolve true se o usuário confirmar.
export function confirmar(titulo: string, mensagem?: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    return Promise.resolve(window.confirm(mensagem ? `${titulo}\n\n${mensagem}` : titulo));
  }
  return new Promise((resolve) => {
    Alert.alert(titulo, mensagem, [
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Confirmar', style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
}
