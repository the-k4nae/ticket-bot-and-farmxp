const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");
const axios = require("axios");

module.exports = {
    name: "skin",
    description: "[ 💡 Utilidade ] Veja a skin de um jogador do Minecraft!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "nick",
            description: "Nick do jogador no Minecraft",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    run: async (client, interaction) => {
        await interaction.deferReply();
        const nick = interaction.options.getString("nick");

        try {
            const res = await axios.get(`https://api.mojang.com/users/profiles/minecraft/${nick}`);
            const uuid = res.data.id;

            const embed = new EmbedBuilder()
                .setTitle(`🎮 Skin de ${nick}`)
                .setColor("#00FFFF")
                .addFields(
                    { name: "👤 Nick", value: `\`${res.data.name}\``, inline: true },
                    { name: "🆔 UUID", value: `\`${uuid}\``, inline: true }
                )
                .setImage(`https://visage.surgeplay.com/full/512/${uuid}`)
                .setThumbnail(`https://visage.surgeplay.com/face/128/${uuid}`)
                .addFields(
                    { name: "🔗 Links", value: `[Face](https://visage.surgeplay.com/face/128/${uuid}) | [Corpo](https://visage.surgeplay.com/full/512/${uuid}) | [Skin](https://visage.surgeplay.com/skin/${uuid})` }
                )
                .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } catch (err) {
            await interaction.editReply({ content: `❌ | Jogador \`${nick}\` não encontrado no Minecraft Java.` });
        }
    }
};