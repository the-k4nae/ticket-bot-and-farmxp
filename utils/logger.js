/**
 * Sistema centralizado de logs
 * Fornece logging estruturado para console e canais do Discord
 */

const { EmbedBuilder } = require("discord.js");
const { general } = require("../DataBaseJson");
const fs = require("fs");
const path = require("path");

// Niveis de log
const LogLevel = {
    DEBUG: 0,
    INFO: 1,
    WARN: 2,
    ERROR: 3,
    FATAL: 4
};

// Cores para embeds do Discord
const LogColors = {
    DEBUG: "#808080",
    INFO: "#00FFFF",
    WARN: "#FFD700",
    ERROR: "#FF6B6B",
    FATAL: "#FF0000",
    SUCCESS: "#00FF00",
    TICKET: "#9B59B6",
    PAYMENT: "#2ECC71",
    MODERATION: "#E74C3C",
    XP: "#F39C12",
    COMMAND: "#3498DB"
};

// Configuracao atual
let currentLogLevel = LogLevel[process.env.LOG_LEVEL?.toUpperCase()] || LogLevel.INFO;

// Diretorio de logs
const logsDir = path.join(__dirname, "..", "logs");
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Formata timestamp para logs
 * @returns {string} Timestamp formatado
 */
function getTimestamp() {
    const now = new Date();
    return now.toISOString().replace("T", " ").substring(0, 19);
}

/**
 * Escreve log em arquivo
 * @param {string} level - Nivel do log
 * @param {string} category - Categoria do log
 * @param {string} message - Mensagem
 * @param {Object} data - Dados adicionais
 */
function writeToFile(level, category, message, data = null) {
    const date = new Date().toISOString().split("T")[0];
    const logFile = path.join(logsDir, `${date}.log`);
    
    const logEntry = {
        timestamp: getTimestamp(),
        level,
        category,
        message,
        data
    };
    
    const line = JSON.stringify(logEntry) + "\n";
    
    fs.appendFile(logFile, line, (err) => {
        if (err) console.error("[Logger] Erro ao escrever log:", err.message);
    });
}

/**
 * Log para console com formatacao
 * @param {string} level - Nivel do log
 * @param {string} category - Categoria
 * @param {string} message - Mensagem
 * @param {Object} data - Dados adicionais
 */
function consoleLog(level, category, message, data = null) {
    const timestamp = getTimestamp();
    const prefix = `[${timestamp}] [${level}] [${category}]`;
    
    switch (level) {
        case "DEBUG":
            console.debug(`\x1b[90m${prefix} ${message}\x1b[0m`, data || "");
            break;
        case "INFO":
            console.info(`\x1b[36m${prefix}\x1b[0m ${message}`, data || "");
            break;
        case "WARN":
            console.warn(`\x1b[33m${prefix} ${message}\x1b[0m`, data || "");
            break;
        case "ERROR":
            console.error(`\x1b[31m${prefix} ${message}\x1b[0m`, data || "");
            break;
        case "FATAL":
            console.error(`\x1b[41m\x1b[37m${prefix} ${message}\x1b[0m`, data || "");
            break;
        default:
            console.log(`${prefix} ${message}`, data || "");
    }
}

/**
 * Funcao principal de log
 * @param {string} level - Nivel do log
 * @param {string} category - Categoria
 * @param {string} message - Mensagem
 * @param {Object} options - Opcoes adicionais
 */
function log(level, category, message, options = {}) {
    const levelNum = LogLevel[level] || LogLevel.INFO;
    
    if (levelNum < currentLogLevel) return;
    
    consoleLog(level, category, message, options.data);
    
    if (process.env.NODE_ENV === "production" || options.saveToFile) {
        writeToFile(level, category, message, options.data);
    }
}

// Funcoes de conveniencia
const debug = (category, message, data) => log("DEBUG", category, message, { data });
const info = (category, message, data) => log("INFO", category, message, { data });
const warn = (category, message, data) => log("WARN", category, message, { data });
const error = (category, message, data) => log("ERROR", category, message, { data, saveToFile: true });
const fatal = (category, message, data) => log("FATAL", category, message, { data, saveToFile: true });

/**
 * Envia log para canal do Discord
 * @param {Client} client - Cliente do Discord
 * @param {string} guildId - ID do servidor
 * @param {string} type - Tipo de log
 * @param {Object} data - Dados do log
 * @returns {Promise<Message|null>}
 */
async function sendDiscordLog(client, guildId, type, data) {
    try {
        // Determina qual canal de logs usar baseado no tipo
        let channelId;
        
        switch (type) {
            case "ticket":
            case "ticket_open":
            case "ticket_close":
            case "ticket_assume":
                channelId = general.get("ticket.definicoes.logsstaff");
                break;
            case "moderation":
            case "ban":
            case "kick":
            case "mute":
            case "warn":
                channelId = general.get(`logs.moderacao_${guildId}`) || general.get(`logs.canal_${guildId}`);
                break;
            case "message_delete":
            case "message_edit":
                channelId = general.get(`logs.canal_${guildId}`);
                break;
            default:
                channelId = general.get(`logs.canal_${guildId}`);
        }
        
        if (!channelId) return null;
        
        const channel = client.channels.cache.get(channelId);
        if (!channel) return null;
        
        const embed = createLogEmbed(type, data);
        return await channel.send({ embeds: [embed] }).catch(() => null);
        
    } catch (err) {
        error("DiscordLog", `Erro ao enviar log: ${err.message}`);
        return null;
    }
}

/**
 * Cria embed de log
 * @param {string} type - Tipo de log
 * @param {Object} data - Dados do log
 * @returns {EmbedBuilder}
 */
function createLogEmbed(type, data) {
    const embed = new EmbedBuilder()
        .setTimestamp();
    
    switch (type) {
        case "ticket_open":
            embed
                .setTitle("Ticket Aberto")
                .setColor(LogColors.TICKET)
                .addFields(
                    { name: "Usuario", value: data.user || "N/A", inline: true },
                    { name: "Funcao", value: data.function || "N/A", inline: true },
                    { name: "Canal", value: data.channel || "N/A", inline: true }
                );
            break;
            
        case "ticket_close":
            embed
                .setTitle("Ticket Fechado")
                .setColor(LogColors.ERROR)
                .addFields(
                    { name: "Usuario", value: data.user || "N/A", inline: true },
                    { name: "Fechado por", value: data.closedBy || "N/A", inline: true },
                    { name: "Funcao", value: data.function || "N/A", inline: true }
                );
            break;
            
        case "ticket_assume":
            embed
                .setTitle("Ticket Assumido")
                .setColor(LogColors.SUCCESS)
                .addFields(
                    { name: "Cliente", value: data.client || "N/A", inline: true },
                    { name: "Staff", value: data.staff || "N/A", inline: true },
                    { name: "Funcao", value: data.function || "N/A", inline: true }
                );
            break;
            
        case "command":
            embed
                .setTitle("Comando Executado")
                .setColor(LogColors.COMMAND)
                .addFields(
                    { name: "Comando", value: `/${data.command}` || "N/A", inline: true },
                    { name: "Usuario", value: data.user || "N/A", inline: true },
                    { name: "Canal", value: data.channel || "N/A", inline: true }
                );
            break;
            
        case "moderation":
            embed
                .setTitle(`Acao de Moderacao: ${data.action || "N/A"}`)
                .setColor(LogColors.MODERATION)
                .addFields(
                    { name: "Alvo", value: data.target || "N/A", inline: true },
                    { name: "Moderador", value: data.moderator || "N/A", inline: true },
                    { name: "Motivo", value: data.reason || "Nao especificado", inline: false }
                );
            break;
            
        case "payment":
            embed
                .setTitle("Pagamento Processado")
                .setColor(LogColors.PAYMENT)
                .addFields(
                    { name: "Valor", value: data.amount || "N/A", inline: true },
                    { name: "Usuario", value: data.user || "N/A", inline: true },
                    { name: "Status", value: data.status || "N/A", inline: true }
                );
            break;
            
        case "xp":
            embed
                .setTitle("Evento de XP")
                .setColor(LogColors.XP)
                .addFields(
                    { name: "Usuario", value: data.user || "N/A", inline: true },
                    { name: "Nivel", value: String(data.level) || "N/A", inline: true },
                    { name: "XP Total", value: String(data.xp) || "N/A", inline: true }
                );
            break;
            
        case "error":
            embed
                .setTitle("Erro no Sistema")
                .setColor(LogColors.ERROR)
                .addFields(
                    { name: "Erro", value: data.error || "N/A", inline: false },
                    { name: "Local", value: data.location || "N/A", inline: true },
                    { name: "Timestamp", value: getTimestamp(), inline: true }
                );
            if (data.stack) {
                embed.addFields({ 
                    name: "Stack Trace", 
                    value: `\`\`\`${data.stack.substring(0, 1000)}\`\`\``, 
                    inline: false 
                });
            }
            break;
            
        default:
            embed
                .setTitle(data.title || "Log do Sistema")
                .setColor(LogColors.INFO)
                .setDescription(data.description || "Sem descricao");
            
            if (data.fields) {
                embed.addFields(data.fields);
            }
    }
    
    if (data.footer) {
        embed.setFooter({ text: data.footer, iconURL: data.footerIcon });
    }
    
    if (data.thumbnail) {
        embed.setThumbnail(data.thumbnail);
    }
    
    return embed;
}

/**
 * Log de comando executado
 * @param {Client} client - Cliente do Discord
 * @param {Interaction} interaction - Interacao
 */
async function logCommand(client, interaction) {
    info("Command", `${interaction.user.tag} executou /${interaction.commandName}`, {
        guild: interaction.guild?.name,
        channel: interaction.channel?.name
    });
    
    // Opcional: enviar para canal de logs
    if (general.get(`logs.comandos_${interaction.guild?.id}`)) {
        await sendDiscordLog(client, interaction.guild.id, "command", {
            command: interaction.commandName,
            user: `${interaction.user.tag} (${interaction.user.id})`,
            channel: `#${interaction.channel?.name}`
        });
    }
}

/**
 * Log de erro com contexto
 * @param {string} location - Local do erro
 * @param {Error} err - Objeto de erro
 * @param {Object} context - Contexto adicional
 */
function logError(location, err, context = {}) {
    error(location, err.message, {
        stack: err.stack,
        ...context
    });
}

/**
 * Limpa logs antigos (mais de 30 dias)
 */
function cleanOldLogs() {
    const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 dias
    const now = Date.now();
    
    fs.readdir(logsDir, (err, files) => {
        if (err) return;
        
        files.forEach(file => {
            const filePath = path.join(logsDir, file);
            fs.stat(filePath, (err, stats) => {
                if (err) return;
                
                if (now - stats.mtime.getTime() > maxAge) {
                    fs.unlink(filePath, () => {});
                }
            });
        });
    });
}

// Limpa logs antigos a cada 24 horas
setInterval(cleanOldLogs, 24 * 60 * 60 * 1000);

module.exports = {
    LogLevel,
    LogColors,
    log,
    debug,
    info,
    warn,
    error,
    fatal,
    sendDiscordLog,
    createLogEmbed,
    logCommand,
    logError,
    cleanOldLogs,
    getTimestamp
};
