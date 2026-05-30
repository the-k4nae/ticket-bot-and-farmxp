const { EmbedBuilder } = require("discord.js");
const { general } = require("../../DataBaseJson");

module.exports = {
    name: "guildMemberRemove",
    run: async (member, client) => {
        const guild = member.guild;
        const canalId = general.get(`bye.canal_${guild.id}`);
        if (!canalId) return;
        const canal = client.channels.cache.get(canalId);
        if (!canal) return;

        const imagem = general.get(`bye.imagem_${guild.id}`) || null;

        const embed = new EmbedBuilder()
            .setTitle("😢 UM MEMBRO SAIU")
            .setDescription(`O membro **${member.user.username}** saiu do servidor **${guild.name}**.\n\nAgora somos **${guild.memberCount}** membros.`)
            .setThumbnail(member.user.displayAvatarURL())
            .setColor("#FF0000")
            .setFooter({ text: `ID do membro: ${member.id}`, iconURL: guild.iconURL() })
            .setTimestamp();

        if (imagem) embed.setImage(imagem);

        canal.send({ embeds: [embed] }).catch(() => {});
    }
};
