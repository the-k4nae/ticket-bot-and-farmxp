const { ApplicationCommandType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "roletarussa",
    description: "[ 🎲 Diversão ] Tente a sorte na roleta russa! 1 em 6 de chance de morrer.",
    type: ApplicationCommandType.ChatInput,
    run: async (client, interaction) => {
        const bala = Math.floor(Math.random() * 6) + 1;

        if (bala === 1) {
            const embed = new EmbedBuilder()
                .setDescription(`💀 | ${interaction.user} apertou o gatilho... **BANG!** Você não teve sorte dessa vez. 😵`)
                .setColor("#FF0000")
                .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
                .setTimestamp();
            return interaction.reply({ embeds: [embed] });
        }

        const embed = new EmbedBuilder()
            .setDescription(`🔫 | ${interaction.user} apertou o gatilho... *click!* Você sobreviveu! 😅 (Câmara ${bala}/6)`)
            .setColor("#00FF00")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
