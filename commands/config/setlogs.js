const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { general } = require("../../DataBaseJson");

module.exports = {
    name: "setlogs",
    description: "[ ⚙️ Config ] Define o canal de logs do servidor!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "canal",
            description: "Canal de logs",
            type: ApplicationCommandOptionType.Channel,
            required: true
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
            return interaction.reply({ content: "❌ | Você precisa de `Gerenciar Servidor` para usar este comando.", flags: 64 });
        }

        const canal = interaction.options.getChannel("canal");
        general.set(`logs.canal_${interaction.guild.id}`, canal.id);

        const embed = new EmbedBuilder()
            .setTitle("✅ Logs Configurado")
            .addFields({ name: "📋 Canal de Logs", value: `${canal}`, inline: true })
            .setColor("#00FF00")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
