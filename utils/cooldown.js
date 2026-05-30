/**
 * Sistema centralizado de cooldown/rate limiting
 * Previne spam e abuso de comandos
 */

const { Collection } = require("discord.js");

// Stores de cooldown
const cooldowns = new Collection();
const globalCooldowns = new Collection();

// Configuracoes padrao (em milissegundos)
const DefaultCooldowns = {
    // Comandos gerais
    DEFAULT: 3000,           // 3 segundos
    
    // Comandos de diversao
    FUN: 5000,               // 5 segundos
    
    // Comandos de moderacao
    MODERATION: 2000,        // 2 segundos
    
    // Comandos de informacao
    INFO: 3000,              // 3 segundos
    
    // Comandos de configuracao
    CONFIG: 5000,            // 5 segundos
    
    // Sistema de tickets
    TICKET_CREATE: 30000,    // 30 segundos
    TICKET_BUTTON: 2000,     // 2 segundos
    
    // Sistema de pagamento
    PAYMENT: 10000,          // 10 segundos
    
    // Sistema de XP
    XP_COMMAND: 10000,       // 10 segundos
    
    // Comandos pesados
    HEAVY: 30000,            // 30 segundos
    
    // Interacoes de botao/select
    INTERACTION: 1500,       // 1.5 segundos
    
    // Global rate limit por usuario
    GLOBAL_LIMIT: 1000       // 1 segundo entre qualquer comando
};

/**
 * Verifica e aplica cooldown
 * @param {string} userId - ID do usuario
 * @param {string} commandName - Nome do comando
 * @param {number} cooldownTime - Tempo de cooldown em ms (opcional)
 * @returns {Object} { onCooldown: boolean, remaining: number }
 */
function checkCooldown(userId, commandName, cooldownTime = DefaultCooldowns.DEFAULT) {
    const key = `${commandName}_${userId}`;
    const now = Date.now();
    
    // Verifica cooldown global primeiro
    const globalRemaining = checkGlobalCooldown(userId);
    if (globalRemaining > 0) {
        return { onCooldown: true, remaining: globalRemaining, type: "global" };
    }
    
    // Verifica cooldown especifico do comando
    if (cooldowns.has(key)) {
        const expirationTime = cooldowns.get(key);
        
        if (now < expirationTime) {
            const remaining = expirationTime - now;
            return { onCooldown: true, remaining, type: "command" };
        }
    }
    
    // Aplica cooldown
    cooldowns.set(key, now + cooldownTime);
    setGlobalCooldown(userId);
    
    // Limpa automaticamente apos expirar
    setTimeout(() => cooldowns.delete(key), cooldownTime);
    
    return { onCooldown: false, remaining: 0 };
}

/**
 * Verifica cooldown global do usuario
 * @param {string} userId - ID do usuario
 * @returns {number} Tempo restante em ms
 */
function checkGlobalCooldown(userId) {
    const now = Date.now();
    
    if (globalCooldowns.has(userId)) {
        const expirationTime = globalCooldowns.get(userId);
        
        if (now < expirationTime) {
            return expirationTime - now;
        }
    }
    
    return 0;
}

/**
 * Define cooldown global do usuario
 * @param {string} userId - ID do usuario
 */
function setGlobalCooldown(userId) {
    const now = Date.now();
    globalCooldowns.set(userId, now + DefaultCooldowns.GLOBAL_LIMIT);
    
    // Limpa automaticamente
    setTimeout(() => globalCooldowns.delete(userId), DefaultCooldowns.GLOBAL_LIMIT);
}

/**
 * Remove cooldown manualmente
 * @param {string} userId - ID do usuario
 * @param {string} commandName - Nome do comando
 */
function removeCooldown(userId, commandName) {
    const key = `${commandName}_${userId}`;
    cooldowns.delete(key);
}

/**
 * Remove todos os cooldowns de um usuario
 * @param {string} userId - ID do usuario
 */
function clearUserCooldowns(userId) {
    for (const [key] of cooldowns) {
        if (key.endsWith(`_${userId}`)) {
            cooldowns.delete(key);
        }
    }
    globalCooldowns.delete(userId);
}

/**
 * Formata tempo restante para exibicao
 * @param {number} ms - Tempo em milissegundos
 * @returns {string} Tempo formatado
 */
function formatCooldownTime(ms) {
    if (ms < 1000) {
        return `${ms}ms`;
    }
    
    const seconds = Math.ceil(ms / 1000);
    
    if (seconds < 60) {
        return `${seconds} segundo${seconds !== 1 ? "s" : ""}`;
    }
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    if (remainingSeconds === 0) {
        return `${minutes} minuto${minutes !== 1 ? "s" : ""}`;
    }
    
    return `${minutes}m ${remainingSeconds}s`;
}

/**
 * Cria mensagem de cooldown padrao
 * @param {number} remaining - Tempo restante em ms
 * @param {string} type - Tipo de cooldown
 * @returns {string} Mensagem formatada
 */
function getCooldownMessage(remaining, type = "command") {
    const formattedTime = formatCooldownTime(remaining);
    
    switch (type) {
        case "global":
            return `Voce esta enviando comandos muito rapido! Aguarde ${formattedTime}.`;
        case "ticket":
            return `Voce precisa aguardar ${formattedTime} antes de abrir outro ticket.`;
        case "payment":
            return `Aguarde ${formattedTime} antes de realizar outra acao de pagamento.`;
        default:
            return `Este comando esta em cooldown. Tente novamente em ${formattedTime}.`;
    }
}

/**
 * Middleware de cooldown para slash commands
 * @param {Interaction} interaction - Interacao do Discord
 * @param {string} category - Categoria do comando
 * @returns {boolean} true se pode executar, false se em cooldown
 */
async function applyCooldown(interaction, category = "DEFAULT") {
    const cooldownTime = DefaultCooldowns[category.toUpperCase()] || DefaultCooldowns.DEFAULT;
    const result = checkCooldown(interaction.user.id, interaction.commandName, cooldownTime);
    
    if (result.onCooldown) {
        await interaction.reply({
            content: getCooldownMessage(result.remaining, result.type),
            flags: 64
        });
        return false;
    }
    
    return true;
}

/**
 * Middleware de cooldown para botoes/interacoes
 * @param {Interaction} interaction - Interacao do Discord
 * @param {string} customId - ID customizado da interacao
 * @returns {boolean} true se pode executar, false se em cooldown
 */
async function applyInteractionCooldown(interaction, customId = null) {
    const id = customId || interaction.customId;
    const result = checkCooldown(interaction.user.id, `interaction_${id}`, DefaultCooldowns.INTERACTION);
    
    if (result.onCooldown) {
        await interaction.reply({
            content: getCooldownMessage(result.remaining, "global"),
            flags: 64
        }).catch(() => {});
        return false;
    }
    
    return true;
}

/**
 * Rate limiter por servidor (para eventos como mensagens)
 */
const guildRateLimits = new Collection();

/**
 * Verifica rate limit por servidor
 * @param {string} guildId - ID do servidor
 * @param {string} eventType - Tipo de evento
 * @param {number} maxRequests - Maximo de requisicoes
 * @param {number} timeWindow - Janela de tempo em ms
 * @returns {boolean} true se permitido, false se limitado
 */
function checkGuildRateLimit(guildId, eventType, maxRequests = 10, timeWindow = 10000) {
    const key = `${guildId}_${eventType}`;
    const now = Date.now();
    
    if (!guildRateLimits.has(key)) {
        guildRateLimits.set(key, { count: 1, resetTime: now + timeWindow });
        return true;
    }
    
    const limit = guildRateLimits.get(key);
    
    if (now > limit.resetTime) {
        limit.count = 1;
        limit.resetTime = now + timeWindow;
        return true;
    }
    
    if (limit.count >= maxRequests) {
        return false;
    }
    
    limit.count++;
    return true;
}

// Limpa caches periodicamente para evitar memory leak
setInterval(() => {
    const now = Date.now();
    
    for (const [key, expirationTime] of cooldowns) {
        if (now > expirationTime) {
            cooldowns.delete(key);
        }
    }
    
    for (const [key, data] of guildRateLimits) {
        if (now > data.resetTime + 60000) {
            guildRateLimits.delete(key);
        }
    }
}, 60000);

module.exports = {
    DefaultCooldowns,
    checkCooldown,
    checkGlobalCooldown,
    setGlobalCooldown,
    removeCooldown,
    clearUserCooldowns,
    formatCooldownTime,
    getCooldownMessage,
    applyCooldown,
    applyInteractionCooldown,
    checkGuildRateLimit
};
