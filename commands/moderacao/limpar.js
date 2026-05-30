const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "limpar",
    description: "[ 🔨 Moderação ] Apaga mensagens do canal!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "quantidade",
            description: "Quantidade de mensagens (1-100)",
            type: ApplicationCommandOptionType.Integer,
            required: true,
            min_value: 1,
            max_value: 100
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
            return interaction.reply({ content: "❌ | Você não tem permissão para apagar mensagens.", flags: 64 });
        }

        const quantidade = interaction.options.getInteger("quantidade");

        try {
            const deletadas = await interaction.channel.bulkDelete(quantidade, true);

            const embed = new EmbedBuilder()
                .setDescription(`🗑️ **${deletadas.size}** mensagens apagadas por ${interaction.user}!`)
                .setColor("#FF0000")
                .setTimestamp();

            const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
            setTimeout(() => msg.delete().catch(() => {}), 4000);
        } catch (err) {
            await interaction.reply({ content: `❌ | Erro: ${err.message}`, flags: 64 });
        }
    }
};
