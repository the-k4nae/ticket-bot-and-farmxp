const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "mute",
    description: "[ 🔨 Moderação ] Silencia um membro temporariamente!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario",
            description: "Usuário a ser silenciado",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "duracao",
            description: "Duração em minutos (padrão: 10)",
            type: ApplicationCommandOptionType.Integer,
            required: false,
            min_value: 1,
            max_value: 40320
        },
        {
            name: "motivo",
            description: "Motivo do silenciamento",
            type: ApplicationCommandOptionType.String,
            required: false
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
            return interaction.reply({ content: "❌ | Você não tem permissão para silenciar membros.", flags: 64 });
        }

        const alvo = interaction.options.getMember("usuario");
        const duracao = interaction.options.getInteger("duracao") || 10;
        const motivo = interaction.options.getString("motivo") || "Nenhum motivo especificado.";

        if (!alvo) return interaction.reply({ content: "❌ | Usuário não encontrado.", flags: 64 });
        if (alvo.id === interaction.user.id) return interaction.reply({ content: "❌ | Você não pode se silenciar!", flags: 64 });

        try {
            await alvo.timeout(duracao * 60 * 1000, motivo);

            const embed = new EmbedBuilder()
                .setTitle("🔇 Membro Silenciado")
                .setThumbnail(alvo.user.displayAvatarURL())
                .addFields(
                    { name: "👤 Membro", value: `\`${alvo.user.username}\``, inline: true },
                    { name: "⏱️ Duração", value: `\`${duracao} minutos\``, inline: true },
                    { name: "👮 Silenciado por", value: `\`${interaction.user.username}\``, inline: true },
                    { name: "📝 Motivo", value: `\`${motivo}\`` }
                )
                .setColor("#FF8C00")
                .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        } catch (err) {
            await interaction.reply({ content: `❌ | Erro ao silenciar: ${err.message}`, flags: 64 });
        }
    }
};
