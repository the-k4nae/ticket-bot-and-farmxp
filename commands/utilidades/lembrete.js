const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "lembrete",
    description: "[ 💡 Utilidade ] Configure um lembrete!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "duracao",
            description: "Em quantos minutos? (ex: 10, 30, 60)",
            type: ApplicationCommandOptionType.Integer,
            required: true,
            min_value: 1,
            max_value: 10080
        },
        {
            name: "mensagem",
            description: "O que devo lembrar?",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    run: async (client, interaction) => {
        const duracao = interaction.options.getInteger("duracao");
        const mensagem = interaction.options.getString("mensagem");
        const tempo = duracao * 60 * 1000;

        const embed = new EmbedBuilder()
            .setTitle("⏰ Lembrete Configurado")
            .addFields(
                { name: "📝 Mensagem", value: mensagem },
                { name: "⏱️ Quando", value: `<t:${Math.floor((Date.now() + tempo) / 1000)}:R>` }
            )
            .setColor("#00FFFF")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });

        setTimeout(async () => {
            const embedLembrete = new EmbedBuilder()
                .setTitle("⏰ Lembrete!")
                .setDescription(`${interaction.user}, você pediu para ser lembrado:\n\n**${mensagem}**`)
                .setColor("#FFFF00")
                .setTimestamp();

            try {
                await interaction.user.send({ embeds: [embedLembrete] });
            } catch {
                interaction.channel.send({ content: `${interaction.user}`, embeds: [embedLembrete] });
            }
        }, tempo);
    }
};
