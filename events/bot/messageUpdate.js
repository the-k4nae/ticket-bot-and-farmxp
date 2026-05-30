const { EmbedBuilder, AuditLogEvent } = require("discord.js");
const { general } = require("../../DataBaseJson");

module.exports = {
    name: "messageUpdate",
    run: async (oldMessage, newMessage, client) => {
        if (!oldMessage.guild) return;
        if (!oldMessage.author) return;
        if (oldMessage.author.bot) return;
        if (oldMessage.content === newMessage.content) return;

        const canalId = general.get(`logs.canal_${oldMessage.guild.id}`);
        if (!canalId) return;
        const canal = client.channels.cache.get(canalId);
        if (!canal) return;

        const embed = new EmbedBuilder()
            .setTitle("✏️ Mensagem Editada")
            .setThumbnail(oldMessage.author.displayAvatarURL())
            .addFields(
                { name: "👤 Editada por", value: `${oldMessage.author}`, inline: true },
                { name: "#️⃣ Canal", value: `${oldMessage.channel}`, inline: true },
                { name: "📤 Antes", value: `\`\`\`${oldMessage.content?.slice(0, 500) || "Não disponível"}\`\`\`` },
                { name: "📥 Depois", value: `\`\`\`${newMessage.content?.slice(0, 500) || "Não disponível"}\`\`\`` }
            )
            .setColor("#FFFF00")
            .setFooter({ text: oldMessage.guild.name, iconURL: oldMessage.guild.iconURL() })
            .setTimestamp();

        canal.send({ embeds: [embed] }).catch(() => {});
    }
};
