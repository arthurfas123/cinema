import { Redirect } from 'expo-router';
import { useAuth } from '../src/contexts/AuthContext';

// Ponto de entrada: redireciona conforme o estado de autenticação.
export default function Index() {
  const { usuario } = useAuth();
  return <Redirect href={usuario ? '/filmes' : '/login'} />;
}
