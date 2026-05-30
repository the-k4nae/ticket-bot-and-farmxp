const { EmbedBuilder } = require("discord.js");
const { general } = require("../../DataBaseJson");

module.exports = {
    name: "guildMemberAdd",
    run: async (member, client) => {
        const guild = member.guild;

        const autoroleId = general.get(`autorole_${guild.id}`);
        if (autoroleId) {
            const cargo = guild.roles.cache.get(autoroleId);
            if (cargo) member.roles.add(cargo).catch(() => {});
        }

        const canalId = general.get(`welcome.canal_${guild.id}`);
        if (!canalId) return;
        const canal = client.channels.cache.get(canalId);
        if (!canal) return;

        const imagem = general.get(`welcome.imagem_${guild.id}`) || null;

        const embed = new EmbedBuilder()
            .setTitle("👋 BEM-VINDO(A)!")
            .setDescription(`Seja muito bem-vindo(a) ${member} ao servidor **${guild.name}** !\n\nAgora somos **${guild.memberCount}** membros no servidor!`)
            .setThumbnail(member.user.displayAvatarURL())
            .setColor("#00FFFF")
            .addFields({ name: "📋 Observação", value: "Leia as regras para evitar punições!" })
            .setFooter({ text: `ID do membro: ${member.id}`, iconURL: guild.iconURL() })
            .setTimestamp();

        if (imagem) embed.setImage(imagem);

        canal.send({ embeds: [embed] }).catch(() => {});
    }
};
