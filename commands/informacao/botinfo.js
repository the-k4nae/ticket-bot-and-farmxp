const { ApplicationCommandType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "botinfo",
    description: "[ 📋 Informação ] Veja informações sobre o bot!",
    type: ApplicationCommandType.ChatInput,
    run: async (client, interaction) => {
        const uptime = process.uptime();
        const dias = Math.floor(uptime / 86400);
        const horas = Math.floor((uptime % 86400) / 3600);
        const minutos = Math.floor((uptime % 3600) / 60);
        const segundos = Math.floor(uptime % 60);

        const embed = new EmbedBuilder()
            .setAuthor({ name: client.user.username, iconURL: client.user.displayAvatarURL() })
            .setThumbnail(client.user.displayAvatarURL())
            .setColor("#00FFFF")
            .addFields(
                { name: "🤖 Nome", value: `\`${client.user.username}\``, inline: true },
                { name: "🆔 ID", value: `\`${client.user.id}\``, inline: true },
                { name: "📡 Ping", value: `\`${client.ws.ping}ms\``, inline: true },
                { name: "🌐 Servidores", value: `\`${client.guilds.cache.size}\``, inline: true },
                { name: "👥 Usuários", value: `\`${client.users.cache.size}\``, inline: true },
                { name: "📁 Canais", value: `\`${client.channels.cache.size}\``, inline: true },
                { name: "⏱️ Uptime", value: `\`${dias}d ${horas}h ${minutos}m ${segundos}s\``, inline: true },
                { name: "📦 Discord.js", value: `\`v${require("discord.js").version}\``, inline: true },
                { name: "🟢 Node.js", value: `\`${process.version}\``, inline: true }
            )
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
