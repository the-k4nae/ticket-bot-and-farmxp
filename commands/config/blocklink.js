const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { general } = require("../../DataBaseJson");

module.exports = {
    name: "blocklink",
    description: "[ ⚙️ Config ] Bloqueia o envio de links no servidor!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "ativo",
            description: "Ativar ou desativar o bloqueio de links",
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "✅ Ativar", value: "on" },
                { name: "❌ Desativar", value: "off" }
            ]
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
            return interaction.reply({ content: "❌ | Você precisa de `Gerenciar Servidor`.", flags: 64 });
        }

        const ativo = interaction.options.getString("ativo") === "on";
        general.set(`blocklink_${interaction.guild.id}`, ativo);

        const embed = new EmbedBuilder()
            .setTitle(`${ativo ? "✅" : "❌"} Bloqueio de Links ${ativo ? "Ativado" : "Desativado"}`)
            .setDescription(ativo ? "Links serão deletados automaticamente no servidor." : "O bloqueio de links foi desativado.")
            .setColor(ativo ? "#00FF00" : "#FF0000")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
