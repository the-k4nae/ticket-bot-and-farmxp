const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "tapa",
    description: "[ 🎲 Diversão ] Dê um tapa em alguém!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario",
            description: "Quem vai receber o tapa?",
            type: ApplicationCommandOptionType.User,
            required: true
        }
    ],
    run: async (client, interaction) => {
        const alvo = interaction.options.getUser("usuario");

        const embed = new EmbedBuilder()
            .setDescription(`👋 **${interaction.user.username}** deu um tapa em **${alvo.username}**! POW! 😵`)
            .setColor("#FF69B4")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
