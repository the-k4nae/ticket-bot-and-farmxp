const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "kiss",
    description: "[ 🎲 Diversão ] Dê um beijo em alguém!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario",
            description: "Quem vai receber o beijo?",
            type: ApplicationCommandOptionType.User,
            required: true
        }
    ],
    run: async (client, interaction) => {
        const alvo = interaction.options.getUser("usuario");
        const gifs = [
            "https://media.giphy.com/media/G3va31oEEnIkM/giphy.gif",
            "https://media.giphy.com/media/bGm9FuBCGg4SY/giphy.gif",
            "https://media.giphy.com/media/11e0gE5Ew3xVDa/giphy.gif"
        ];
        const gif = gifs[Math.floor(Math.random() * gifs.length)];

        const embed = new EmbedBuilder()
            .setDescription(`💋 **${interaction.user.username}** deu um beijo em **${alvo.username}**! 😘`)
            .setImage(gif)
            .setColor("#FF69B4")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
