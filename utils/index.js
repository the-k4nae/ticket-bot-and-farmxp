/**
 * Exporta todos os utilitarios do bot
 */

const permissions = require("./permissions");
const logger = require("./logger");
const cooldown = require("./cooldown");
const errors = require("./errors");
const backup = require("./backup");

module.exports = {
    // Permissions
    ...permissions,
    
    // Logger
    ...logger,
    
    // Cooldown
    ...cooldown,
    
    // Errors
    ...errors,
    
    // Backup
    ...backup,
    
    // Namespaced exports
    permissions,
    logger,
    cooldown,
    errors,
    backup
};
