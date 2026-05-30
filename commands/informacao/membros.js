const { ApplicationCommandType, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "membros",
    description: "[ 📋 Informação ] Veja a contagem de membros do servidor!",
    type: ApplicationCommandType.ChatInput,
    run: async (client, interaction) => {
        const guild = interaction.guild;
        await guild.members.fetch();

        const humanos = guild.members.cache.filter(m => !m.user.bot).size;
        const bots = guild.members.cache.filter(m => m.user.bot).size;

        const embed = new EmbedBuilder()
            .setTitle(`👥 Membros de ${guild.name}`)
            .addFields(
                { name: "📊 Total", value: `\`${guild.memberCount}\``, inline: true },
                { name: "👤 Humanos", value: `\`${humanos}\``, inline: true },
                { name: "🤖 Bots", value: `\`${bots}\``, inline: true }
            )
            .setThumbnail(guild.iconURL())
            .setColor("#00FFFF")
            .setFooter({ text: guild.name, iconURL: guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
