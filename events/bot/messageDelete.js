const { EmbedBuilder } = require("discord.js");
const { general } = require("../../DataBaseJson");

module.exports = {
    name: "messageDelete",
    run: async (message, client) => {
        if (!message.guild) return;
        if (!message.author) return;
        if (message.author.bot) return;

        const canalId = general.get(`logs.canal_${message.guild.id}`);
        if (!canalId) return;
        const canal = client.channels.cache.get(canalId);
        if (!canal) return;

        const embed = new EmbedBuilder()
            .setTitle("🗑️ Mensagem Deletada")
            .setThumbnail(message.author?.displayAvatarURL())
            .addFields(
                { name: "👤 Autor", value: `${message.author || "Desconhecido"}`, inline: true },
                { name: "#️⃣ Canal", value: `${message.channel}`, inline: true },
                { name: "📋 Conteúdo", value: `\`\`\`${message.content?.slice(0, 1000) || "Não disponível"}\`\`\`` }
            )
            .setColor("#FF0000")
            .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL() })
            .setTimestamp();

        canal.send({ embeds: [embed] }).catch(() => {});
    }
};
