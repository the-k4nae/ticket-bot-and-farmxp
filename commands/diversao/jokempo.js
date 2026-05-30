const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "jokempo",
    description: "[ 🎲 Diversão ] Jogue pedra, papel ou tesoura contra o bot!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "escolha",
            description: "Escolha sua jogada",
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "🪨 Pedra", value: "pedra" },
                { name: "📄 Papel", value: "papel" },
                { name: "✂️ Tesoura", value: "tesoura" }
            ]
        }
    ],
    run: async (client, interaction) => {
        const escolhas = ["pedra", "papel", "tesoura"];
        const emojis = { pedra: "🪨", papel: "📄", tesoura: "✂️" };
        const jogador = interaction.options.getString("escolha");
        const bot = escolhas[Math.floor(Math.random() * escolhas.length)];

        let resultado;
        if (jogador === bot) {
            resultado = "🤝 **Empate!**";
        } else if (
            (jogador === "pedra" && bot === "tesoura") ||
            (jogador === "papel" && bot === "pedra") ||
            (jogador === "tesoura" && bot === "papel")
        ) {
            resultado = "🏆 **Você ganhou!**";
        } else {
            resultado = "💀 **Você perdeu!**";
        }

        const embed = new EmbedBuilder()
            .setTitle("🎮 Pedra, Papel ou Tesoura")
            .addFields(
                { name: "Sua escolha", value: `${emojis[jogador]} ${jogador}`, inline: true },
                { name: "Minha escolha", value: `${emojis[bot]} ${bot}`, inline: true },
                { name: "Resultado", value: resultado }
            )
            .setColor("#00FFFF")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
