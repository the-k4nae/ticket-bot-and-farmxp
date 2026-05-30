const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "aviso",
    description: "[ 🔨 Moderação ] Dê um aviso a um membro!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario",
            description: "Usuário que receberá o aviso",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "mensagem",
            description: "Mensagem de aviso",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
            return interaction.reply({ content: "❌ | Você não tem permissão para avisar membros.", flags: 64 });
        }

        const alvo = interaction.options.getUser("usuario");
        const mensagem = interaction.options.getString("mensagem");

        const embedPublico = new EmbedBuilder()
            .setTitle("⚠️ Aviso Emitido")
            .setThumbnail(alvo.displayAvatarURL())
            .addFields(
                { name: "👤 Membro", value: `${alvo}`, inline: true },
                { name: "👮 Avisado por", value: `${interaction.user}`, inline: true },
                { name: "📝 Mensagem", value: mensagem }
            )
            .setColor("#FFFF00")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        const embedDM = new EmbedBuilder()
            .setTitle(`⚠️ Você recebeu um aviso em ${interaction.guild.name}`)
            .addFields(
                { name: "👮 Enviado por", value: `\`${interaction.user.username}\``, inline: true },
                { name: "📝 Mensagem", value: mensagem }
            )
            .setColor("#FFFF00")
            .setTimestamp();

        try { await alvo.send({ embeds: [embedDM] }); } catch (e) {}

        await interaction.reply({ embeds: [embedPublico] });
    }
};
