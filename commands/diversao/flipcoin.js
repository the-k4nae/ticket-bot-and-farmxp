const { ApplicationCommandType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "flipcoin",
    description: "[ 🎲 Diversão ] Jogue uma moeda e veja se cai cara ou coroa!",
    type: ApplicationCommandType.ChatInput,
    run: async (client, interaction) => {
        const resultados = ["🪙 Caiu **Cara**!", "🪙 Caiu **Coroa**!"];
        const resultado = resultados[Math.floor(Math.random() * resultados.length)];

        const embed = new EmbedBuilder()
            .setDescription(`${interaction.user} jogou a moeda...\n\n${resultado}`)
            .setColor("#00FFFF")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
