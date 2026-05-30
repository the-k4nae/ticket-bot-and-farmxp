/**
 * Sistema centralizado de tratamento de erros
 * Fornece mensagens de erro amigaveis e logging adequado
 */

const { EmbedBuilder } = require("discord.js");
const { logError, error } = require("./logger");

/**
 * Tipos de erro conhecidos e suas mensagens amigaveis
 */
const ErrorMessages = {
    // Erros de permissao
    MISSING_PERMISSIONS: {
        user: "Voce nao tem permissao para executar esta acao.",
        bot: "O bot nao tem as permissoes necessarias para executar esta acao.",
        title: "Permissao Negada"
    },
    
    // Erros de configuracao
    NOT_CONFIGURED: {
        user: "Esta funcionalidade ainda nao foi configurada. Peca para um administrador configurar.",
        title: "Nao Configurado"
    },
    INVALID_CONFIG: {
        user: "A configuracao desta funcionalidade esta invalida ou incompleta.",
        title: "Configuracao Invalida"
    },
    
    // Erros de usuario
    USER_NOT_FOUND: {
        user: "O usuario especificado nao foi encontrado no servidor.",
        title: "Usuario Nao Encontrado"
    },
    MEMBER_LEFT: {
        user: "O usuario saiu do servidor ou nao esta mais disponivel.",
        title: "Membro Indisponivel"
    },
    SELF_ACTION: {
        user: "Voce nao pode executar esta acao em si mesmo.",
        title: "Acao Invalida"
    },
    TARGET_BOT: {
        user: "Esta acao nao pode ser executada em bots.",
        title: "Alvo Invalido"
    },
    HIERARCHY_ERROR: {
        user: "Voce nao pode executar esta acao em usuarios com cargo superior ou igual ao seu.",
        title: "Erro de Hierarquia"
    },
    
    // Erros de canal
    CHANNEL_NOT_FOUND: {
        user: "O canal especificado nao foi encontrado ou foi deletado.",
        title: "Canal Nao Encontrado"
    },
    INVALID_CHANNEL_TYPE: {
        user: "Este tipo de canal nao e suportado para esta acao.",
        title: "Tipo de Canal Invalido"
    },
    CANNOT_SEND: {
        user: "O bot nao consegue enviar mensagens neste canal.",
        title: "Sem Permissao de Envio"
    },
    
    // Erros de ticket
    TICKET_EXISTS: {
        user: "Voce ja possui um ticket aberto. Feche o atual antes de abrir outro.",
        title: "Ticket Existente"
    },
    TICKET_NOT_FOUND: {
        user: "Este ticket nao foi encontrado ou ja foi fechado.",
        title: "Ticket Nao Encontrado"
    },
    TICKET_DISABLED: {
        user: "O sistema de tickets esta desativado no momento.",
        title: "Sistema Desativado"
    },
    NOT_TICKET_OWNER: {
        user: "Apenas o dono do ticket pode executar esta acao.",
        title: "Sem Permissao"
    },
    
    // Erros de pagamento
    PAYMENT_FAILED: {
        user: "Ocorreu um erro ao processar o pagamento. Tente novamente mais tarde.",
        title: "Erro no Pagamento"
    },
    PAYMENT_NOT_CONFIGURED: {
        user: "O sistema de pagamentos nao esta configurado.",
        title: "Pagamento Nao Configurado"
    },
    INVALID_AMOUNT: {
        user: "O valor especificado e invalido.",
        title: "Valor Invalido"
    },
    
    // Erros de IA
    AI_ERROR: {
        user: "Ocorreu um erro ao processar a resposta da IA. Tente novamente.",
        title: "Erro de IA"
    },
    AI_NOT_CONFIGURED: {
        user: "O sistema de IA nao esta configurado corretamente.",
        title: "IA Nao Configurada"
    },
    AI_RATE_LIMITED: {
        user: "Limite de requisicoes atingido. Aguarde um momento e tente novamente.",
        title: "Limite de IA"
    },
    
    // Erros de XP
    XP_DISABLED: {
        user: "O sistema de XP esta desativado neste servidor.",
        title: "XP Desativado"
    },
    USER_BLACKLISTED: {
        user: "Voce esta na blacklist do sistema de XP.",
        title: "Usuario Bloqueado"
    },
    
    // Erros de API/rede
    API_ERROR: {
        user: "Ocorreu um erro ao comunicar com um servico externo. Tente novamente.",
        title: "Erro de API"
    },
    TIMEOUT: {
        user: "A operacao demorou muito tempo. Tente novamente.",
        title: "Tempo Esgotado"
    },
    RATE_LIMITED: {
        user: "Muitas requisicoes. Aguarde um momento e tente novamente.",
        title: "Limite de Requisicoes"
    },
    
    // Erros internos
    INTERNAL_ERROR: {
        user: "Ocorreu um erro interno. Se persistir, contate um administrador.",
        title: "Erro Interno"
    },
    DATABASE_ERROR: {
        user: "Erro ao acessar o banco de dados. Tente novamente.",
        title: "Erro de Dados"
    },
    
    // Erros genericos
    UNKNOWN_ERROR: {
        user: "Ocorreu um erro inesperado. Tente novamente mais tarde.",
        title: "Erro Desconhecido"
    },
    INVALID_INPUT: {
        user: "Os dados fornecidos sao invalidos.",
        title: "Entrada Invalida"
    },
    COOLDOWN: {
        user: "Aguarde um momento antes de executar esta acao novamente.",
        title: "Cooldown Ativo"
    }
};

/**
 * Classe de erro customizada com contexto
 */
class BotError extends Error {
    constructor(type, details = {}) {
        const errorInfo = ErrorMessages[type] || ErrorMessages.UNKNOWN_ERROR;
        super(errorInfo.user);
        
        this.name = "BotError";
        this.type = type;
        this.title = errorInfo.title;
        this.details = details;
        this.timestamp = new Date();
    }
}

/**
 * Cria embed de erro padronizado
 * @param {string} type - Tipo do erro
 * @param {Object} options - Opcoes adicionais
 * @returns {EmbedBuilder}
 */
function createErrorEmbed(type, options = {}) {
    const errorInfo = ErrorMessages[type] || ErrorMessages.UNKNOWN_ERROR;
    
    const embed = new EmbedBuilder()
        .setColor("#FF6B6B")
        .setTitle(options.title || errorInfo.title)
        .setDescription(options.message || errorInfo.user)
        .setTimestamp();
    
    if (options.fields) {
        embed.addFields(options.fields);
    }
    
    if (options.footer) {
        embed.setFooter({ text: options.footer });
    }
    
    return embed;
}

/**
 * Responde a uma interacao com erro
 * @param {Interaction} interaction - Interacao do Discord
 * @param {string} type - Tipo do erro
 * @param {Object} options - Opcoes adicionais
 */
async function replyWithError(interaction, type, options = {}) {
    const errorInfo = ErrorMessages[type] || ErrorMessages.UNKNOWN_ERROR;
    const message = options.message || errorInfo.user;
    
    const content = options.useEmbed
        ? { embeds: [createErrorEmbed(type, options)], flags: 64 }
        : { content: `**${errorInfo.title}**\n${message}`, flags: 64 };
    
    try {
        if (interaction.deferred || interaction.replied) {
            await interaction.editReply(content);
        } else {
            await interaction.reply(content);
        }
    } catch (err) {
        // Ignora erros de resposta
    }
}

/**
 * Handler global de erros para comandos
 * @param {Error} err - Erro capturado
 * @param {Interaction} interaction - Interacao do Discord
 * @param {string} commandName - Nome do comando
 */
async function handleCommandError(err, interaction, commandName) {
    // Log do erro
    logError(`Command:${commandName}`, err, {
        user: interaction.user?.id,
        guild: interaction.guild?.id,
        channel: interaction.channel?.id
    });
    
    // Determina o tipo de erro
    let errorType = "INTERNAL_ERROR";
    
    if (err.code === 50001 || err.code === 50013) {
        errorType = "MISSING_PERMISSIONS";
    } else if (err.code === 10007 || err.code === 10013) {
        errorType = "USER_NOT_FOUND";
    } else if (err.code === 10003) {
        errorType = "CHANNEL_NOT_FOUND";
    } else if (err.code === 50007) {
        errorType = "CANNOT_SEND";
    } else if (err.code === 429) {
        errorType = "RATE_LIMITED";
    } else if (err.name === "BotError") {
        errorType = err.type;
    }
    
    await replyWithError(interaction, errorType);
}

/**
 * Handler de erros para interacoes de botao/menu
 * @param {Error} err - Erro capturado
 * @param {Interaction} interaction - Interacao do Discord
 * @param {string} customId - ID customizado
 */
async function handleInteractionError(err, interaction, customId) {
    logError(`Interaction:${customId}`, err, {
        user: interaction.user?.id,
        guild: interaction.guild?.id
    });
    
    try {
        const content = {
            content: "Ocorreu um erro ao processar esta acao. Tente novamente.",
            flags: 64
        };
        
        if (interaction.deferred || interaction.replied) {
            await interaction.followUp(content);
        } else {
            await interaction.reply(content);
        }
    } catch {
        // Ignora erros de resposta
    }
}

/**
 * Wrapper para executar funcoes com tratamento de erro
 * @param {Function} fn - Funcao a executar
 * @param {Object} context - Contexto para log
 * @returns {Function} Funcao wrapped
 */
function withErrorHandling(fn, context = {}) {
    return async (...args) => {
        try {
            return await fn(...args);
        } catch (err) {
            logError(context.location || "Unknown", err, context);
            throw err;
        }
    };
}

/**
 * Valida e retorna erro se dados estiverem faltando
 * @param {Object} data - Dados a validar
 * @param {Array} required - Campos obrigatorios
 * @returns {string|null} Tipo de erro ou null se valido
 */
function validateRequired(data, required) {
    for (const field of required) {
        if (data[field] === undefined || data[field] === null || data[field] === "") {
            return "INVALID_INPUT";
        }
    }
    return null;
}

/**
 * Verifica se um erro e recuperavel (pode tentar novamente)
 * @param {Error} err - Erro a verificar
 * @returns {boolean}
 */
function isRecoverableError(err) {
    const recoverableCodes = [429, 500, 502, 503, 504];
    return recoverableCodes.includes(err.code) || 
           err.name === "ETIMEDOUT" ||
           err.name === "ECONNRESET";
}

/**
 * Executa funcao com retry automatico
 * @param {Function} fn - Funcao a executar
 * @param {Object} options - Opcoes de retry
 * @returns {Promise<any>}
 */
async function withRetry(fn, options = {}) {
    const maxRetries = options.maxRetries || 3;
    const delay = options.delay || 1000;
    const backoff = options.backoff || 2;
    
    let lastError;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            return await fn();
        } catch (err) {
            lastError = err;
            
            if (!isRecoverableError(err) || attempt === maxRetries - 1) {
                throw err;
            }
            
            const waitTime = delay * Math.pow(backoff, attempt);
            await new Promise(resolve => setTimeout(resolve, waitTime));
        }
    }
    
    throw lastError;
}

module.exports = {
    ErrorMessages,
    BotError,
    createErrorEmbed,
    replyWithError,
    handleCommandError,
    handleInteractionError,
    withErrorHandling,
    validateRequired,
    isRecoverableError,
    withRetry
};
