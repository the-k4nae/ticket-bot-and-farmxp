const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "ship",
    description: "[ 🎲 Diversão ] Calcule a compatibilidade amorosa entre dois usuários!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario1",
            description: "Primeiro usuário",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "usuario2",
            description: "Segundo usuário (opcional, padrão: você)",
            type: ApplicationCommandOptionType.User,
            required: false
        }
    ],
    run: async (client, interaction) => {
        const user1 = interaction.options.getUser("usuario1");
        const user2 = interaction.options.getUser("usuario2") || interaction.user;

        const barras = ["█░░░░░░░░░", "██░░░░░░░░", "███░░░░░░░", "████░░░░░░", "█████░░░░░", "██████░░░░", "███████░░░", "████████░░", "█████████░", "██████████"];
        const porcentagem = Math.floor(Math.random() * 101);
        const indice = Math.min(Math.floor(porcentagem / 10), 9);

        let emoji = "💔";
        if (porcentagem >= 70) emoji = "💖";
        else if (porcentagem >= 40) emoji = "💛";

        const embed = new EmbedBuilder()
            .setTitle(`${emoji} Ship`)
            .setDescription(`**${user1.username}** + **${user2.username}**`)
            .addFields(
                { name: "Compatibilidade", value: `**${porcentagem}%** \`[${barras[indice]}]\`` }
            )
            .setThumbnail(user1.displayAvatarURL())
            .setColor("#FF69B4")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
