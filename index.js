require("dotenv").config();
const { Client, GatewayIntentBits, Collection, Partials } = require("discord.js");
const fs = require("fs");
const path = require("path");
const { info, error, fatal, logError } = require("./utils/logger");
const { startAutoBackup, verifyIntegrity, repairCorrupted } = require("./utils/backup");

console.clear();

// Cria diretorios necessarios
const requiredDirs = ["transcripts", "logs", "backups"];
for (const dir of requiredDirs) {
  const dirPath = path.join(__dirname, dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

// Verifica integridade dos dados antes de iniciar
info("Startup", "Verificando integridade dos dados...");
const integrity = verifyIntegrity();
if (integrity.invalid.length > 0 || integrity.missing.length > 0) {
  info("Startup", "Reparando arquivos corrompidos/faltantes...");
  const repair = repairCorrupted();
  if (repair.failed.length > 0) {
    fatal("Startup", `Falha ao reparar: ${repair.failed.join(", ")}`);
  }
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildMessageTyping,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.DirectMessageReactions,
    GatewayIntentBits.DirectMessageTyping
  ],
  partials: [
    Partials.Message,
    Partials.Channel
  ]
});

module.exports = client;
client.slashCommands = new Collection();

// Token via variavel de ambiente (prioritario) ou config.json
const token = process.env.DISCORD_TOKEN || require("./config.json").token;

if (!token || token === "seu_token_aqui") {
  fatal("Startup", "Token do Discord nao configurado! Configure DISCORD_TOKEN no .env");
  process.exit(1);
}

client.login(token);

const evento = require("./handler/Events");
evento.run(client);
require("./handler/index")(client);

// Inicia backup automatico apos login bem-sucedido
client.once("ready", () => {
  startAutoBackup();
  info("Startup", "Sistema de backup automatico iniciado");
});

// Handlers de erro globais aprimorados
process.on('unhandledRejection', (err) => {
  logError("UnhandledRejection", err);
});

process.on('uncaughtException', (err) => {
  logError("UncaughtException", err);
  // Nao encerra o processo para erros nao-fatais
  if (err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT') {
    error("Process", "Erro de conexao, continuando...");
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  info("Process", "Recebido SIGINT, encerrando...");
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', () => {
  info("Process", "Recebido SIGTERM, encerrando...");
  client.destroy();
  process.exit(0);
});
