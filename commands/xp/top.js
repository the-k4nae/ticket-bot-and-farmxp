const {
    ApplicationCommandType,
    ApplicationCommandOptionType,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ComponentType
} = require("discord.js");
const { getLeaderboard, progressoNivel } = require("../../Functions/xpSystem");

const MEDALS = ["🥇", "🥈", "🥉"];
const POR_PAGINA = 10;

function buildEmbed(interaction, items, pagina, total, totalPaginas) {
    const inicio = (pagina - 1) * POR_PAGINA;

    const descricao = items.map((u, i) => {
        const pos = inicio + i + 1;
        const medal = pos <= 3 ? MEDALS[pos - 1] : `\`#${pos}\``;
        const { nivel } = progressoNivel(u.xp);
        const tag = interaction.guild.members.cache.get(u.userId)?.user?.username || `ID: ${u.userId}`;
        return `${medal} **${tag}** · Nível \`${nivel}\` · \`${u.xp.toLocaleString("pt-BR")} XP\``;
    }).join("\n");

    return new EmbedBuilder()
        .setTitle(`🏆 Ranking de XP — ${interaction.guild.name}`)
        .setDescription(descricao || "Nenhum usuário no ranking ainda.")
        .setColor("#FFD700")
        .setThumbnail(interaction.guild.iconURL())
        .setFooter({
            text: `Página ${pagina}/${totalPaginas} · ${total} usuário(s) no ranking`,
            iconURL: interaction.guild.iconURL()
        })
        .setTimestamp();
}

function buildRow(pagina, totalPaginas) {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId("top_anterior")
            .setLabel("◀ Anterior")
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(pagina <= 1),
        new ButtonBuilder()
            .setCustomId("top_pagina")
            .setLabel(`${pagina} / ${totalPaginas}`)
            .setStyle(ButtonStyle.Primary)
            .setDisabled(true),
        new ButtonBuilder()
            .setCustomId("top_proximo")
            .setLabel("Próximo ▶")
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(pagina >= totalPaginas)
    );
}

module.exports = {
    name: "top",
    description: "[ 🏆 XP ] Veja o ranking de XP do servidor!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "pagina",
            description: "Número da página (padrão: 1)",
            type: ApplicationCommandOptionType.Integer,
            required: false,
            min_value: 1
        }
    ],
    run: async (client, interaction) => {
        await interaction.deferReply();

        let pagina = interaction.options.getInteger("pagina") || 1;
        let { items, total, totalPaginas } = getLeaderboard(interaction.guild.id, pagina, POR_PAGINA);

        if (total === 0) {
            return interaction.editReply({ content: "❌ Nenhum usuário com XP registrado ainda!" });
        }

        if (pagina > totalPaginas) pagina = totalPaginas;
        ({ items, total, totalPaginas } = getLeaderboard(interaction.guild.id, pagina, POR_PAGINA));

        const embed = buildEmbed(interaction, items, pagina, total, totalPaginas);
        const row = buildRow(pagina, totalPaginas);

        const reply = await interaction.editReply({
            embeds: [embed],
            components: totalPaginas > 1 ? [row] : []
        });

        if (totalPaginas <= 1) return;

        const coletor = reply.createMessageComponentCollector({
            componentType: ComponentType.Button,
            filter: i => i.user.id === interaction.user.id && i.customId.startsWith("top_"),
            time: 120000
        });

        coletor.on("collect", async i => {
            if (i.customId === "top_anterior") pagina = Math.max(1, pagina - 1);
            if (i.customId === "top_proximo") pagina = Math.min(totalPaginas, pagina + 1);

            const dados = getLeaderboard(interaction.guild.id, pagina, POR_PAGINA);
            const novoEmbed = buildEmbed(interaction, dados.items, pagina, dados.total, dados.totalPaginas);
            const novaRow = buildRow(pagina, dados.totalPaginas);

            await i.update({ embeds: [novoEmbed], components: [novaRow] });
        });

        coletor.on("end", async () => {
            await interaction.editReply({ components: [] }).catch(() => {});
        });
    }
};
