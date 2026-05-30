const { ApplicationCommandType } = require('discord.js');
const { owner } = require('../../config.json');
const { tickets } = require('../../DataBaseJson');

module.exports = {
    name: 'closeall',
    description: '[ 🔒 Owner ] Exclui todos os Tickets abertos',
    type: ApplicationCommandType.ChatInput,
    run: async (client, interaction) => {
        if (interaction.user.id !== owner) {
            return interaction.reply({
                content: '`🚫 | Você não tem permissão para usar este comando.`',
                flags: 64
            });
        }

        await interaction.reply({ content: '`🔄 | Excluindo todos os Tickets...`', flags: 64 });

        const channelsToDelete = interaction.guild.channels.cache.filter(c => c.name.startsWith("🎫・"));
        let deletedCount = 0;

        for (const channel of channelsToDelete.values()) {
            try {
                tickets.delete(`${channel.id}`);
                await channel.delete();
                deletedCount++;
            } catch (err) {
                console.error(`Não foi possível excluir o canal ${channel.name}:`, err);
            }
        }

        await interaction.editReply({
            content: deletedCount > 0
                ? `\`🎉 | ${deletedCount} ticket(s) excluído(s) com sucesso.\``
                : '`⚠️ | Nenhum Ticket encontrado para excluir.`'
        });
    },
};
