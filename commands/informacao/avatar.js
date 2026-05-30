const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "avatar",
    description: "[ 📋 Informação ] Veja o avatar de um usuário!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario",
            description: "Usuário (padrão: você)",
            type: ApplicationCommandOptionType.User,
            required: false
        }
    ],
    run: async (client, interaction) => {
        const alvo = interaction.options.getUser("usuario") || interaction.user;

        const embed = new EmbedBuilder()
            .setTitle(`🖼️ Avatar de ${alvo.username}`)
            .setImage(alvo.displayAvatarURL({ size: 1024 }))
            .setColor("#00FFFF")
            .addFields(
                { name: "Links", value: `[PNG](${alvo.displayAvatarURL({ format: "png", size: 1024 })}) | [JPG](${alvo.displayAvatarURL({ format: "jpg", size: 1024 })}) | [WEBP](${alvo.displayAvatarURL({ format: "webp", size: 1024 })})` }
            )
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
