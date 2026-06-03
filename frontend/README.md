# Cinema App (React Native + Expo)

Aplicativo móvel que consome a **Cinema API** (NestJS) deste mesmo repositório.

## Funcionalidades

- 🔐 **Autenticação JWT**: login, cadastro de usuário e recuperação de senha (token).
- 🎬 **Listar filmes** em cartaz (com gênero, classificação e sinopse).
- 🕒 **Listar sessões** por filme (horário, sala e valor).
- 🛒 **Compra de ingressos**:
  1. Escolher a sessão
  2. Escolher os assentos (grade visual, marca assentos ocupados, inteira/meia)
  3. Adicionar combos de lanches
  4. Efetuar pagamento (cartão ou PIX — simulado)
- 🧾 **Comprovante** detalhado da compra.
- 💾 **Armazenamento local (SQLite)** dos ingressos + **DB Sync**: a compra é salva
  localmente; se a API estiver indisponível, fica pendente e é sincronizada depois
  pela tela *Meus ingressos*.

## Pré-requisitos

- Node 18+ e o app **Expo Go** no celular (ou um emulador Android/iOS).
- A **Cinema API** rodando (`npm run start:dev` na raiz do projeto) e populada
  com dados de exemplo (`npm run seed`).

## Configuração

1. Instale as dependências:
   ```bash
   cd frontend
   npm install
   ```
2. Copie `.env.example` para `.env` e ajuste a URL da API:
   ```
   EXPO_PUBLIC_API_URL=http://SEU_IP:3000
   ```
   - **Celular físico (Expo Go):** use o IP da sua máquina na rede local
     (ex.: `http://192.168.0.10:3000`). `localhost` **não** funciona no celular.
   - **Emulador Android:** `http://10.0.2.2:3000`.
   - **Web:** `http://localhost:3000`.

## Executar

```bash
npm run start
```

Abra o QR Code no Expo Go, ou pressione `a` (Android) / `w` (web).

## Estrutura

```
app/                      # rotas (expo-router)
  _layout.tsx             # providers + guarda de autenticação
  login / register / forgot-password
  filmes / sessoes / ingressos
  compra/assentos · lanches · pagamento · comprovante
src/
  api/                    # axios + interceptor JWT + chamadas à API
  contexts/               # AuthContext (JWT) e PurchaseContext (fluxo de compra)
  db/                     # SQLite (expo-sqlite): armazenamento local de ingressos
  services/               # checkout (compra) e sync (DB Sync)
  components/ui.tsx       # componentes reutilizáveis
  theme.ts                # cores e formatação
```

## Como o JWT é usado

`AuthContext` guarda o token em `expo-secure-store`. O interceptor em
`src/api/client.ts` injeta `Authorization: Bearer <token>` em toda requisição.
A rota `POST /pedido` da API é protegida por `JwtAuthGuard` — sem token válido,
retorna 401.

## Como o DB Sync funciona

Toda compra grava um registro em `ingressos_locais` (SQLite) com o `payload`
necessário para recriar o pedido. Se a chamada à API tiver sucesso, o registro
nasce `sincronizado = 1`. Se falhar (offline), nasce `sincronizado = 0` e a tela
*Meus ingressos* mostra um botão **Sincronizar agora**, que reenvia os pendentes
(`src/services/sync.ts`).
