const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");
const {
    getUser,
    progressoNivel,
    barraProgresso,
    getRankUsuario
} = require("../../Functions/xpSystem");

module.exports = {
    name: "rank",
    description: "[ 🏆 XP ] Veja seu nível, XP e progresso no servidor!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario",
            description: "Ver o rank de outro usuário",
            type: ApplicationCommandOptionType.User,
            required: false
        }
    ],
    run: async (client, interaction) => {
        await interaction.deferReply();

        const alvo = interaction.options.getMember("usuario") || interaction.member;
        const guildId = interaction.guild.id;
        const userId = alvo.id;

        const userData = getUser(guildId, userId);

        if (userData.xp === 0 && userData.nivel === 0) {
            return interaction.editReply({
                content: `❌ ${alvo.id === interaction.user.id ? "Você ainda não" : `${alvo} ainda`} tem XP registrado neste servidor.`
            });
        }

        const { nivel, xpAtual, xpProximo, xpTotal } = progressoNivel(userData.xp);
        const barra = barraProgresso(xpAtual, xpProximo, 14);
        const rankPos = getRankUsuario(guildId, userId);

        const cores = ["#808080", "#4FC3F7", "#81C784", "#FFD54F", "#FF8A65", "#CE93D8", "#EF5350"];
        const corIndex = Math.min(Math.floor(nivel / 5), cores.length - 1);
        const cor = cores[corIndex];

        const streakBadge = userData.streak >= 7 ? " 🔥" : userData.streak >= 3 ? " ✨" : "";

        const embed = new EmbedBuilder()
            .setAuthor({
                name: `${alvo.user.username}${streakBadge} · #${rankPos} no Servidor`,
                iconURL: alvo.user.displayAvatarURL()
            })
            .setThumbnail(alvo.user.displayAvatarURL({ size: 256 }))
            .setColor(cor)
            .setTitle(`🎮 Perfil de XP`)
            .addFields(
                {
                    name: "📊 Progresso",
                    value: [
                        `> **Nível Atual:** \`${nivel}\``,
                        `> **XP Total:** \`${xpTotal.toLocaleString("pt-BR")}\``,
                        `> **XP no Nível:** \`${xpAtual.toLocaleString("pt-BR")} / ${xpProximo.toLocaleString("pt-BR")}\``,
                    ].join("\n"),
                    inline: false
                },
                {
                    name: "⚡ Barra de Progresso",
                    value: barra,
                    inline: false
                },
                {
                    name: "📈 Estatísticas",
                    value: [
                        `> **Mensagens:** \`${(userData.mensagens || 0).toLocaleString("pt-BR")}\``,
                        `> **XP de Voz:** \`${(userData.xpVoz || 0).toLocaleString("pt-BR")}\``,
                        `> **Streak:** \`${userData.streak || 0} dias\` ${streakBadge}`,
                    ].join("\n"),
                    inline: true
                },
                {
                    name: "🎯 Próximo Nível",
                    value: [
                        `> **Nível:** \`${nivel + 1}\``,
                        `> **Faltam:** \`${(xpProximo - xpAtual).toLocaleString("pt-BR")} XP\``,
                    ].join("\n"),
                    inline: true
                }
            )
            .setFooter({
                text: `${interaction.guild.name} · Sistema de XP`,
                iconURL: interaction.guild.iconURL()
            })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    }
};
