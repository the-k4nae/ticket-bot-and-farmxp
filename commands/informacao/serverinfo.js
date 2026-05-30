const { ApplicationCommandType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "serverinfo",
    description: "[ 📋 Informação ] Veja informações detalhadas sobre o servidor!",
    type: ApplicationCommandType.ChatInput,
    run: async (client, interaction) => {
        const guild = interaction.guild;
        await guild.members.fetch();

        const humanos = guild.members.cache.filter(m => !m.user.bot).size;
        const bots = guild.members.cache.filter(m => m.user.bot).size;
        const canaisTexto = guild.channels.cache.filter(c => c.type === 0).size;
        const canaisVoz = guild.channels.cache.filter(c => c.type === 2).size;

        const verificacao = {
            NONE: "Nenhuma",
            LOW: "Baixa",
            MEDIUM: "Média",
            HIGH: "Alta",
            VERY_HIGH: "Muito Alta"
        };

        const embed = new EmbedBuilder()
            .setAuthor({ name: `Informações de ${guild.name}`, iconURL: guild.iconURL() })
            .setThumbnail(guild.iconURL())
            .setColor("#00FFFF")
            .addFields(
                { name: "🏷️ Nome", value: `\`${guild.name}\``, inline: true },
                { name: "🆔 ID", value: `\`${guild.id}\``, inline: true },
                { name: "👑 Dono", value: `<@${guild.ownerId}>`, inline: true },
                { name: "📅 Criado em", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: true },
                { name: "🛡️ Verificação", value: `\`${verificacao[guild.verificationLevel] || guild.verificationLevel}\``, inline: true },
                { name: `<a:boost:799321658660749322> Impulsos`, value: `\`${guild.premiumSubscriptionCount || 0}\``, inline: true },
                { name: "👥 Membros", value: `👤 Humanos: \`${humanos}\`\n🤖 Bots: \`${bots}\`\n📊 Total: \`${guild.memberCount}\``, inline: true },
                { name: "📁 Canais", value: `💬 Texto: \`${canaisTexto}\`\n🔊 Voz: \`${canaisVoz}\``, inline: true },
                { name: "🎭 Cargos", value: `\`${guild.roles.cache.size}\``, inline: true },
                { name: "😀 Emojis", value: `\`${guild.emojis.cache.size}\``, inline: true }
            )
            .setFooter({ text: guild.name, iconURL: guild.iconURL() })
            .setTimestamp();

        if (guild.bannerURL()) embed.setImage(guild.bannerURL());

        await interaction.reply({ embeds: [embed] });
    }
};
