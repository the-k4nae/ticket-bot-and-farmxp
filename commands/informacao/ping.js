const { ApplicationCommandType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "ping",
    description: "[ 📋 Informação ] Veja a latência do bot!",
    type: ApplicationCommandType.ChatInput,
    run: async (client, interaction) => {
        const embed = new EmbedBuilder()
            .setTitle("🏓 Pong!")
            .addFields(
                { name: "📡 Latência WebSocket", value: `\`${client.ws.ping}ms\``, inline: true },
                { name: "⏱️ Tempo de Resposta", value: `\`${Date.now() - interaction.createdTimestamp}ms\``, inline: true }
            )
            .setColor("#00FFFF")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
