const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { general } = require("../../DataBaseJson");

module.exports = {
    name: "setwelcome",
    description: "[ ⚙️ Config ] Define o canal de boas-vindas!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "canal",
            description: "Canal de boas-vindas",
            type: ApplicationCommandOptionType.Channel,
            required: true
        },
        {
            name: "imagem",
            description: "URL da imagem de fundo (opcional)",
            type: ApplicationCommandOptionType.String,
            required: false
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
            return interaction.reply({ content: "❌ | Você precisa de `Gerenciar Servidor` para usar este comando.", flags: 64 });
        }

        const canal = interaction.options.getChannel("canal");
        const imagem = interaction.options.getString("imagem");

        general.set(`welcome.canal_${interaction.guild.id}`, canal.id);
        if (imagem) general.set(`welcome.imagem_${interaction.guild.id}`, imagem);

        const embed = new EmbedBuilder()
            .setTitle("✅ Boas-vindas Configurado")
            .addFields(
                { name: "📢 Canal", value: `${canal}`, inline: true },
                { name: "🖼️ Imagem", value: imagem ? `[Ver imagem](${imagem})` : "`Padrão`", inline: true }
            )
            .setColor("#00FF00")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
