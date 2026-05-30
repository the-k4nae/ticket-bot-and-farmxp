# Bot Discord — Ticket + XP + Pagamentos

Bot completo para Discord com sistema de tickets, XP, moderação, pagamentos via Pix e integração com IA (Groq).

---

## Requisitos

- Node.js **v18** ou superior
- Conta no [Discord Developer Portal](https://discord.com/developers/applications)
- Chave de API do [Groq](https://console.groq.com) (para o assistente de IA nos tickets)
- Conta no Mercado Pago (opcional, para pagamentos automáticos)

---

## Instalação

```bash
# Clone ou extraia o projeto
cd pasta-do-bot

# Instale as dependências
npm install

# Configure o .env (veja abaixo)
cp .env .env.bak   # backup do exemplo
nano .env
```

---

## Configuração — `.env`

Preencha o arquivo `.env` com seus dados:

```env
TOKEN=seu_token_do_bot_aqui
GROQ_API_KEY=sua_chave_groq_aqui
OWNER_ID=seu_id_de_usuario_discord
BOT_ID=id_do_bot
```

> **Importante:** nunca suba o `.env` para o GitHub. Ele já está no `.gitignore`.

---

## Configuração — `config.json`

```json
{
  "owner": "SEU_ID_AQUI",
  "botid": "ID_DO_BOT_AQUI",
  "CLIENT_ID": "ID_DO_BOT_AQUI"
}
```

> O token **não** deve ficar no `config.json`. Use apenas o `.env`.

---

## Como iniciar

```bash
node index.js
```

Na primeira vez que o bot entrar no servidor, use o comando `/configurar` para abrir o painel de configuração.

---

## Registrar os Slash Commands

Os comandos são registrados automaticamente na inicialização via o handler em `handler/index.js`. Se quiser forçar o re-registro manualmente, reinicie o bot — ele registra os comandos no `ready`.

---

## Sistemas disponíveis

### 🎫 Tickets

| Comando | Descrição |
|---|---|
| `/painel` | Envia o painel de abertura de tickets no canal |
| `/staffhub` | Painel de controle para a staff |
| `/closeall` | Fecha todos os tickets abertos |
| `/nuke` | Recria o canal atual (limpa histórico) |
| `/cleardm` | Limpa DMs do bot com um usuário |
| `/debug` | Verifica a configuração do sistema de tickets |
| `/rdefaults` | Reseta as configurações para o padrão |

**Configuração via `/configurar` → Tickets:**
- Canal de abertura de tickets
- Categoria onde os canais serão criados
- Canal de logs da staff
- Mensagem e embed do painel
- Cargo da staff

---

### 💰 Pagamentos

O bot suporta dois modos de pagamento:

**Automático (Mercado Pago):**
- Geração de QR Code Pix
- Confirmação automática via polling
- Configure em `/configurar → Pagamentos → Automático`
- Insira o token do Mercado Pago

**Semi-automático (Pix manual):**
- Bot exibe a chave Pix e aguarda confirmação manual por um cargo aprovador
- Configure em `/configurar → Pagamentos → Semi-automático`
- Defina a chave Pix, tipo (CPF, e-mail, telefone, aleatória) e cargo aprovador

---

### ⭐ Sistema de XP

| Comando | Descrição |
|---|---|
| `/rank` | Exibe o rank e XP do usuário |
| `/top` | Leaderboard do servidor |
| `/xpconfig` | Configurações gerais do XP |
| `/setroles` | Vincula cargos a níveis |
| `/setlevelup` | Configura a mensagem de level up |

**Como funciona:**
- Usuários ganham XP ao enviar mensagens (15–40 XP por mensagem)
- Cooldown de 20 segundos entre ganhos de XP
- Mensagens com menos de 4 caracteres ou só emojis não contam
- XP de voz: 10 XP por minuto em canal de voz
- Sistema de streak diário com bônus de multiplicador
- Cargos podem ser atribuídos automaticamente ao atingir um nível

**Configuração via `/xpconfig`:**
- Ativar/desativar o sistema
- Multiplicador global de XP
- Canais permitidos ou bloqueados
- Usuários na blacklist
- Eventos de XP em dobro com data de início/fim

---

### 🔨 Moderação

| Comando | Descrição |
|---|---|
| `/ban` | Bane um usuário |
| `/kick` | Expulsa um usuário |
| `/mute` | Silencia um usuário |
| `/aviso` | Envia um aviso (também por DM) |
| `/limpar` | Apaga mensagens em massa |
| `/lock` | Trava/destrava um canal |
| `/sorteio` | Cria um sorteio |
| `/anuncio` | Envia um anúncio formatado |

---

### ℹ️ Informação

| Comando | Descrição |
|---|---|
| `/userinfo` | Informações de um usuário |
| `/serverinfo` | Informações do servidor |
| `/botinfo` | Informações do bot |
| `/avatar` | Avatar de um usuário |
| `/membros` | Contagem de membros |
| `/ping` | Latência do bot |

---

### 🎮 Diversão

| Comando | Descrição |
|---|---|
| `/ship` | Shippa dois usuários |
| `/jokempo` | Pedra papel tesoura |
| `/flipcoin` | Cara ou coroa |
| `/roletarussa` | Roleta russa |
| `/perguntar` | Pergunta para o bot |
| `/reverse` | Inverte um texto |
| `/abraco` / `/kiss` / `/tapa` | Ações com outro usuário |

---

### 🛠️ Utilidades

| Comando | Descrição |
|---|---|
| `/skin` | Skin de um jogador Minecraft |
| `/sugestao` | Envia uma sugestão |
| `/lembrete` | Define um lembrete |

---

## Configuração geral — `/configurar`

O comando `/configurar` abre um painel visual com todas as seções:

- **Geral** — cargo de membro, canal de boas-vindas, logs, auto-role
- **Proteção** — bloqueio de links e convites
- **XP** — configuração completa do sistema de experiência
- **Anúncio** — canal e modelo de anúncio padrão

---

## Banco de dados

O bot usa arquivos JSON locais via `wio.db`:

| Arquivo | Conteúdo |
|---|---|
| `DataBaseJson/general.json` | Configurações do servidor |
| `DataBaseJson/ticket.json` | Dados dos tickets abertos |
| `DataBaseJson/xp.json` | XP e dados de usuários |
| `DataBaseJson/xpConfig.json` | Configurações do sistema de XP |

---

## Estrutura de pastas

```
├── index.js              # Entrada principal
├── config.json           # IDs do bot
├── .env                  # Tokens e chaves (não subir no git)
├── handler/              # Carregamento automático de eventos e comandos
├── commands/             # Slash commands organizados por categoria
│   ├── config/
│   ├── moderacao/
│   ├── ticket/
│   ├── xp/
│   ├── informacao/
│   ├── diversao/
│   └── utilidades/
├── events/
│   ├── bot/              # Eventos do Discord (ready, messageCreate, etc.)
│   └── interaction/      # Handlers de botões, modais e select menus
├── Functions/            # Lógica de sistemas (XP, pagamentos, painéis)
├── Lib/                  # Utilitários internos (QRCode, etc.)
└── DataBaseJson/         # Banco de dados JSON
```

---

## Permissões necessárias para o bot

No Discord Developer Portal, ative os seguintes **Privileged Gateway Intents**:

- `SERVER MEMBERS INTENT`
- `MESSAGE CONTENT INTENT`

Permissões recomendadas no servidor:
- Gerenciar canais
- Gerenciar cargos
- Ler/enviar mensagens
- Gerenciar mensagens
- Ver membros
- Moderar membros

---

## Suporte

Abra uma issue no repositório ou entre em contato pelo servidor de suporte.
