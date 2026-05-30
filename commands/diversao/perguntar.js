const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "perguntar",
    description: "[ 🎲 Diversão ] Faça uma pergunta e receba uma resposta mágica!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "pergunta",
            description: "Qual é a sua pergunta?",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    run: async (client, interaction) => {
        const pergunta = interaction.options.getString("pergunta");
        const respostas = [
            "✅ Sim, com certeza!",
            "✅ Definitivamente sim!",
            "✅ Muito provável!",
            "✅ Parece que sim!",
            "🤔 Talvez...",
            "🤔 Não tenho certeza...",
            "🤔 Pergunta de novo mais tarde!",
            "🤔 Melhor não contar agora.",
            "❌ Não parece bom...",
            "❌ Não, de forma alguma!",
            "❌ Minhas fontes dizem que não.",
            "❌ Definitivamente não!"
        ];
        const resposta = respostas[Math.floor(Math.random() * respostas.length)];

        const embed = new EmbedBuilder()
            .setTitle("🎱 Bola Mágica")
            .addFields(
                { name: "❓ Pergunta", value: pergunta },
                { name: "💬 Resposta", value: resposta }
            )
            .setColor("#00FFFF")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
