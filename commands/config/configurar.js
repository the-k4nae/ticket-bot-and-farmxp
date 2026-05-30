const { ApplicationCommandType, PermissionFlagsBits } = require("discord.js");
const { painelConfigurar } = require("../../Functions/configurar");

module.exports = {
    name: "configurar",
    description: "[ ⚙️ Config ] Painel completo de configurações do servidor!",
    type: ApplicationCommandType.ChatInput,
    defaultMemberPermissions: PermissionFlagsBits.ManageGuild,
    run: async (client, interaction) => {
        painelConfigurar(interaction, client);
    }
};
