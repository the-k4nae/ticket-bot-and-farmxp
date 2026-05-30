const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "ban",
    description: "[ 🔨 Moderação ] Bane um membro do servidor!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario",
            description: "Usuário a ser banido",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "motivo",
            description: "Motivo do banimento",
            type: ApplicationCommandOptionType.String,
            required: false
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers)) {
            return interaction.reply({ content: "❌ | Você não tem permissão para banir membros.", flags: 64 });
        }

        const alvo = interaction.options.getMember("usuario");
        const motivo = interaction.options.getString("motivo") || "Nenhum motivo especificado.";

        if (!alvo) return interaction.reply({ content: "❌ | Usuário não encontrado.", flags: 64 });
        if (alvo.id === interaction.user.id) return interaction.reply({ content: "❌ | Você não pode se banir!", flags: 64 });
        if (!alvo.bannable) return interaction.reply({ content: "❌ | Não consigo banir este usuário.", flags: 64 });

        try {
            await alvo.ban({ reason: motivo });

            const embed = new EmbedBuilder()
                .setTitle("🔨 Membro Banido")
                .setThumbnail(alvo.user.displayAvatarURL())
                .addFields(
                    { name: "👤 Membro", value: `\`${alvo.user.username}\``, inline: true },
                    { name: "🆔 ID", value: `\`${alvo.id}\``, inline: true },
                    { name: "👮 Banido por", value: `\`${interaction.user.username}\``, inline: true },
                    { name: "📝 Motivo", value: `\`${motivo}\`` }
                )
                .setColor("#FF0000")
                .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        } catch (err) {
            await interaction.reply({ content: `❌ | Erro ao banir: ${err.message}`, flags: 64 });
        }
    }
};
