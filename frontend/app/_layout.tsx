import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import { PurchaseProvider } from '../src/contexts/PurchaseContext';
import { cores } from '../src/theme';

// Rotas que NÃO exigem autenticação
const ROTAS_PUBLICAS = ['login', 'register', 'forgot-password'];

function Guarda({ children }: { children: React.ReactNode }) {
  const { usuario, carregando } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (carregando) return;
    const rotaAtual = segments[0] ?? '';
    const emRotaPublica = ROTAS_PUBLICAS.includes(rotaAtual);

    if (!usuario && !emRotaPublica) {
      router.replace('/login');
    } else if (usuario && emRotaPublica) {
      router.replace('/filmes');
    }
  }, [usuario, carregando, segments]);

  if (carregando) {
    return (
      <View style={{ flex: 1, backgroundColor: cores.fundo, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={cores.primaria} />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <PurchaseProvider>
          <StatusBar style="light" />
          <Guarda>
            <Stack
              screenOptions={{
                headerStyle: { backgroundColor: cores.cartao },
                headerTintColor: cores.texto,
                contentStyle: { backgroundColor: cores.fundo },
              }}
            >
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="login" options={{ headerShown: false }} />
              <Stack.Screen name="register" options={{ title: 'Criar conta' }} />
              <Stack.Screen name="forgot-password" options={{ title: 'Recuperar senha' }} />
              <Stack.Screen name="filmes" options={{ title: 'Filmes em cartaz' }} />
              <Stack.Screen name="sessoes" options={{ title: 'Sessões' }} />
              <Stack.Screen name="ingressos" options={{ title: 'Meus ingressos' }} />
              <Stack.Screen name="compra/assentos" options={{ title: 'Escolha os assentos' }} />
              <Stack.Screen name="compra/lanches" options={{ title: 'Lanches e combos' }} />
              <Stack.Screen name="compra/pagamento" options={{ title: 'Pagamento' }} />
              <Stack.Screen name="compra/comprovante" options={{ title: 'Comprovante', headerBackVisible: false }} />
            </Stack>
          </Guarda>
        </PurchaseProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
