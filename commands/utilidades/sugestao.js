const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, ButtonBuilder, ActionRowBuilder } = require("discord.js");
const { general } = require("../../DataBaseJson");

module.exports = {
    name: "sugestao",
    description: "[ 💡 Utilidade ] Envie uma sugestão para o servidor!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "texto",
            description: "Sua sugestão",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    run: async (client, interaction) => {
        const texto = interaction.options.getString("texto");
        const canalId = general.get("ticket.definicoes.sugestoes");

        if (!canalId) {
            return interaction.reply({ content: "❌ | Canal de sugestões não configurado. Use `/setsugestoes` para configurar.", flags: 64 });
        }

        const canal = client.channels.cache.get(canalId);
        if (!canal) return interaction.reply({ content: "❌ | Canal de sugestões não encontrado.", flags: 64 });

        const embed = new EmbedBuilder()
            .setAuthor({ name: `Sugestão de ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() })
            .setDescription(texto)
            .setColor("#FFFF00")
            .addFields(
                { name: "✅ Aprovações", value: "`0`", inline: true },
                { name: "❌ Rejeições", value: "`0`", inline: true }
            )
            .setFooter({ text: `ID: ${interaction.user.id}`, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId("sugestao_aprovar").setLabel("✅ Aprovar").setStyle(3),
            new ButtonBuilder().setCustomId("sugestao_rejeitar").setLabel("❌ Rejeitar").setStyle(4)
        );

        await canal.send({ embeds: [embed], components: [row] });
        await interaction.reply({ content: "✅ Sua sugestão foi enviada!", flags: 64 });
    }
};
