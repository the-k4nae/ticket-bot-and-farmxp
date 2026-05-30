/**
 * Sistema centralizado de permissoes
 * Substitui verificacoes duplicadas em todo o codigo
 */

const { general } = require("../DataBaseJson");

// Cache de configuracoes para evitar leituras repetidas
const configCache = new Map();
const CACHE_TTL = 60000; // 1 minuto

/**
 * Obtem configuracao com cache
 * @param {string} key - Chave da configuracao
 * @returns {any} Valor da configuracao
 */
function getConfigCached(key) {
    const cached = configCache.get(key);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.value;
    }
    const value = general.get(key);
    configCache.set(key, { value, timestamp: Date.now() });
    return value;
}

/**
 * Limpa o cache de configuracoes
 */
function clearConfigCache() {
    configCache.clear();
}

/**
 * Verifica se o usuario e o dono do bot
 * @param {string} userId - ID do usuario
 * @returns {boolean}
 */
function isOwner(userId) {
    const ownerId = process.env.OWNER_ID || require("../config.json").owner;
    return userId === ownerId;
}

/**
 * Verifica se o membro e staff
 * @param {GuildMember} member - Membro do Discord
 * @returns {boolean}
 */
function isStaff(member) {
    if (!member || !member.roles) return false;
    
    const cargoStaff = getConfigCached("ticket.definicoes.cargostaff");
    if (!cargoStaff) return false;
    
    // Suporta array ou string unica
    if (Array.isArray(cargoStaff)) {
        return cargoStaff.some(role => member.roles.cache.has(role));
    }
    
    return member.roles.cache.has(cargoStaff);
}

/**
 * Verifica se o usuario tem permissao de staff OU e o dono
 * @param {Interaction} interaction - Interacao do Discord
 * @returns {boolean}
 */
function hasStaffPermission(interaction) {
    return isOwner(interaction.user.id) || isStaff(interaction.member);
}

/**
 * Verifica se o usuario tem uma permissao especifica do Discord
 * @param {GuildMember} member - Membro do Discord
 * @param {PermissionFlagsBits} permission - Permissao a verificar
 * @returns {boolean}
 */
function hasDiscordPermission(member, permission) {
    if (!member || !member.permissions) return false;
    return member.permissions.has(permission);
}

/**
 * Verifica se o usuario e admin (permissao Administrator)
 * @param {GuildMember} member - Membro do Discord
 * @returns {boolean}
 */
function isAdmin(member) {
    const { PermissionFlagsBits } = require("discord.js");
    return hasDiscordPermission(member, PermissionFlagsBits.Administrator);
}

/**
 * Verifica se o usuario pode moderar (Kick/Ban)
 * @param {GuildMember} member - Membro do Discord
 * @returns {boolean}
 */
function canModerate(member) {
    const { PermissionFlagsBits } = require("discord.js");
    return hasDiscordPermission(member, PermissionFlagsBits.KickMembers) ||
           hasDiscordPermission(member, PermissionFlagsBits.BanMembers);
}

/**
 * Verifica se o usuario pode gerenciar mensagens
 * @param {GuildMember} member - Membro do Discord
 * @returns {boolean}
 */
function canManageMessages(member) {
    const { PermissionFlagsBits } = require("discord.js");
    return hasDiscordPermission(member, PermissionFlagsBits.ManageMessages);
}

/**
 * Verifica se o usuario pode gerenciar canais
 * @param {GuildMember} member - Membro do Discord
 * @returns {boolean}
 */
function canManageChannels(member) {
    const { PermissionFlagsBits } = require("discord.js");
    return hasDiscordPermission(member, PermissionFlagsBits.ManageChannels);
}

/**
 * Verifica se o usuario pode gerenciar cargos
 * @param {GuildMember} member - Membro do Discord
 * @returns {boolean}
 */
function canManageRoles(member) {
    const { PermissionFlagsBits } = require("discord.js");
    return hasDiscordPermission(member, PermissionFlagsBits.ManageRoles);
}

/**
 * Middleware para verificar permissoes em comandos slash
 * @param {string} requiredPermission - Tipo de permissao: "owner", "staff", "admin", "moderator"
 * @returns {Function} Funcao de verificacao
 */
function requirePermission(requiredPermission) {
    return (interaction) => {
        switch (requiredPermission) {
            case "owner":
                return isOwner(interaction.user.id);
            case "staff":
                return hasStaffPermission(interaction);
            case "admin":
                return isOwner(interaction.user.id) || isAdmin(interaction.member);
            case "moderator":
                return isOwner(interaction.user.id) || canModerate(interaction.member);
            default:
                return false;
        }
    };
}

/**
 * Mensagens de erro padronizadas para falta de permissao
 */
const PermissionErrors = {
    NOT_OWNER: "Apenas o dono do bot pode executar esta acao.",
    NOT_STAFF: "Apenas membros da equipe (staff) podem executar esta acao.",
    NOT_ADMIN: "Voce precisa de permissao de Administrador para executar esta acao.",
    NOT_MODERATOR: "Voce precisa de permissoes de moderacao para executar esta acao.",
    MISSING_PERMISSION: "Voce nao tem permissao para executar esta acao.",
    BOT_MISSING_PERMISSION: "O bot nao tem permissao para executar esta acao."
};

module.exports = {
    isOwner,
    isStaff,
    hasStaffPermission,
    hasDiscordPermission,
    isAdmin,
    canModerate,
    canManageMessages,
    canManageChannels,
    canManageRoles,
    requirePermission,
    getConfigCached,
    clearConfigCache,
    PermissionErrors
};
