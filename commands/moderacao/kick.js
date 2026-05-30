const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "kick",
    description: "[ 🔨 Moderação ] Expulsa um membro do servidor!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario",
            description: "Usuário a ser expulso",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "motivo",
            description: "Motivo da expulsão",
            type: ApplicationCommandOptionType.String,
            required: false
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.KickMembers)) {
            return interaction.reply({ content: "❌ | Você não tem permissão para expulsar membros.", flags: 64 });
        }

        const alvo = interaction.options.getMember("usuario");
        const motivo = interaction.options.getString("motivo") || "Nenhum motivo especificado.";

        if (!alvo) return interaction.reply({ content: "❌ | Usuário não encontrado.", flags: 64 });
        if (alvo.id === interaction.user.id) return interaction.reply({ content: "❌ | Você não pode se expulsar!", flags: 64 });
        if (!alvo.kickable) return interaction.reply({ content: "❌ | Não consigo expulsar este usuário.", flags: 64 });

        try {
            await alvo.kick(motivo);

            const embed = new EmbedBuilder()
                .setTitle("👢 Membro Expulso")
                .setThumbnail(alvo.user.displayAvatarURL())
                .addFields(
                    { name: "👤 Membro", value: `\`${alvo.user.username}\``, inline: true },
                    { name: "🆔 ID", value: `\`${alvo.id}\``, inline: true },
                    { name: "👮 Expulso por", value: `\`${interaction.user.username}\``, inline: true },
                    { name: "📝 Motivo", value: `\`${motivo}\`` }
                )
                .setColor("#FF8C00")
                .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        } catch (err) {
            await interaction.reply({ content: `❌ | Erro ao expulsar: ${err.message}`, flags: 64 });
        }
    }
};
