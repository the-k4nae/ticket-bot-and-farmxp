const { InteractionType, EmbedBuilder } = require("discord.js");
const { logCommand, error: logError } = require("../../utils/logger");
const { applyCooldown, DefaultCooldowns } = require("../../utils/cooldown");
const { handleCommandError, replyWithError } = require("../../utils/errors");
const { hasStaffPermission, isOwner, isAdmin, canModerate } = require("../../utils/permissions");

// Mapeamento de comandos para categorias de cooldown
const commandCooldowns = {
    // Comandos de diversao
    "abraco": "FUN",
    "kiss": "FUN",
    "tapa": "FUN",
    "ship": "FUN",
    "flipcoin": "FUN",
    "jokempo": "FUN",
    "perguntar": "FUN",
    "reverse": "FUN",
    "roletarussa": "FUN",
    
    // Comandos de configuracao
    "configurar": "CONFIG",
    "setlogs": "CONFIG",
    "setwelcome": "CONFIG",
    "setsugestoes": "CONFIG",
    "autorole": "CONFIG",
    
    // Comandos de moderacao
    "ban": "MODERATION",
    "kick": "MODERATION",
    "mute": "MODERATION",
    "limpar": "MODERATION",
    
    // Comandos de XP
    "rank": "XP_COMMAND",
    "top": "XP_COMMAND",
    
    // Comandos informativos
    "help": "INFO",
    "ping": "INFO",
    "botinfo": "INFO",
    "serverinfo": "INFO",
    "userinfo": "INFO",
    "avatar": "INFO"
};

// Comandos que requerem permissoes especiais
const permissionRequirements = {
    // Staff apenas
    "closeall": "staff",
    "nuke": "staff",
    "rdefaults": "staff",
    
    // Admin apenas
    "configurar": "admin",
    "setlogs": "admin",
    "setwelcome": "admin",
    "setsugestoes": "admin",
    "autorole": "admin",
    "blockinvite": "admin",
    "blocklink": "admin",
    
    // Moderadores
    "ban": "moderator",
    "kick": "moderator",
    "mute": "moderator",
    "limpar": "moderator",
    "lock": "moderator",
    "aviso": "moderator"
};

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {
        if (interaction.type !== InteractionType.ApplicationCommand) return;

        const cmd = client.slashCommands.get(interaction.commandName);
        if (!cmd) return;

        // Garante que member esta disponivel
        interaction["member"] = interaction.guild.members.cache.get(interaction.user.id);
        
        // Verifica permissoes especiais
        const requiredPerm = permissionRequirements[interaction.commandName];
        if (requiredPerm) {
            let hasPermission = false;
            
            switch (requiredPerm) {
                case "owner":
                    hasPermission = isOwner(interaction.user.id);
                    break;
                case "staff":
                    hasPermission = hasStaffPermission(interaction);
                    break;
                case "admin":
                    hasPermission = isOwner(interaction.user.id) || isAdmin(interaction.member);
                    break;
                case "moderator":
                    hasPermission = isOwner(interaction.user.id) || canModerate(interaction.member);
                    break;
            }
            
            if (!hasPermission) {
                return replyWithError(interaction, "MISSING_PERMISSIONS");
            }
        }
        
        // Aplica cooldown
        const cooldownCategory = commandCooldowns[interaction.commandName] || "DEFAULT";
        const canProceed = await applyCooldown(interaction, cooldownCategory);
        if (!canProceed) return;

        // Executa o comando com tratamento de erro
        try {
            await cmd.run(client, interaction);
            
            // Log do comando
            logCommand(client, interaction);
            
        } catch (err) {
            await handleCommandError(err, interaction, interaction.commandName);
        }
    }
};
