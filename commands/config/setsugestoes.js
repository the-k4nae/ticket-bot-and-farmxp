const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { general } = require("../../DataBaseJson");
const { owner } = require("../../config.json");

module.exports = {
    name: "setsugestoes",
    description: "[ ⚙️ Config ] Define o canal de sugestões!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "canal",
            description: "Canal de sugestões",
            type: ApplicationCommandOptionType.Channel,
            required: true
        }
    ],
    run: async (client, interaction) => {
        if (interaction.user.id !== owner && !interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
            return interaction.reply({ content: "❌ | Você não tem permissão para usar este comando.", flags: 64 });
        }

        const canal = interaction.options.getChannel("canal");
        general.set("ticket.definicoes.sugestoes", canal.id);

        const embed = new EmbedBuilder()
            .setTitle("✅ Canal de Sugestões Configurado")
            .addFields({ name: "💡 Canal", value: `${canal}` })
            .setColor("#00FF00")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
