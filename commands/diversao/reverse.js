const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "reverse",
    description: "[ 🎲 Diversão ] Inverta qualquer texto!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "texto",
            description: "Texto que deseja inverter",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    run: async (client, interaction) => {
        const texto = interaction.options.getString("texto");
        const invertido = texto.split("").reverse().join("");

        const embed = new EmbedBuilder()
            .setTitle("🔄 Texto Invertido")
            .addFields(
                { name: "📝 Original", value: `\`\`\`${texto}\`\`\`` },
                { name: "🔄 Invertido", value: `\`\`\`${invertido}\`\`\`` }
            )
            .setColor("#00FFFF")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
