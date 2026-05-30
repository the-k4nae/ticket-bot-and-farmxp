const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "userinfo",
    description: "[ 📋 Informação ] Veja informações detalhadas sobre um usuário!",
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
        const alvo = interaction.options.getMember("usuario") || interaction.member;
        const user = alvo.user;

        const cargos = alvo.roles.cache
            .sort((a, b) => b.position - a.position)
            .map(r => r.toString())
            .slice(0, -1);

        const embed = new EmbedBuilder()
            .setAuthor({ name: `Informações de ${user.username}`, iconURL: user.displayAvatarURL() })
            .setThumbnail(user.displayAvatarURL({ size: 512 }))
            .setColor("#00FFFF")
            .addFields(
                { name: "👤 Usuário", value: `\`${user.username}\``, inline: true },
                { name: "🆔 ID", value: `\`${user.id}\``, inline: true },
                { name: "🤖 É Bot?", value: `\`${user.bot ? "Sim" : "Não"}\``, inline: true },
                { name: "📅 Conta Criada", value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`, inline: true },
                { name: "📥 Entrou no Servidor", value: `<t:${Math.floor(alvo.joinedTimestamp / 1000)}:F>`, inline: true },
                { name: "🏆 Maior Cargo", value: `${alvo.roles.highest}`, inline: true },
                { name: `📋 Cargos (${cargos.length})`, value: cargos.length > 0 ? cargos.slice(0, 10).join(", ") : "`Nenhum`" }
            )
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
