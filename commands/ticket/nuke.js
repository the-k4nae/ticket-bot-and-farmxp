const { ApplicationCommandType, ChannelType } = require('discord.js');
const { owner } = require('../../config.json');

module.exports = {
    name: 'nuke',
    description: '[ 🔒 Owner ] Exclui e recria o canal atual',
    type: ApplicationCommandType.ChatInput,
    run: async (client, interaction) => {
        if (interaction.user.id !== owner) {
            return interaction.reply({
                content: '`🚫 | Você não tem permissão para usar este comando.`',
                flags: 64
            });
        }

        const channel = interaction.channel;
        const channelName = channel.name;
        const position = channel.position;
        const parent = channel.parentId;
        const overwrites = channel.permissionOverwrites.cache;

        await interaction.reply({ content: '`🔄 | Nukando canal...`', flags: 64 });

        await channel.delete();

        const newChannel = await interaction.guild.channels.create({
            name: channelName,
            type: ChannelType.GuildText,
            position: position,
            parent: parent,
            permissionOverwrites: overwrites
        });

        await newChannel.send({ content: `nuked by ${interaction.user.username}` });
    },
};
