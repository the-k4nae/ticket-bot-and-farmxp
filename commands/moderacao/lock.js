const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "lock",
    description: "[ 🔨 Moderação ] Bloqueia ou desbloqueia um canal!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "acao",
            description: "Ação a ser realizada",
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "🔒 Bloquear", value: "on" },
                { name: "🔓 Desbloquear", value: "off" }
            ]
        },
        {
            name: "canal",
            description: "Canal a ser bloqueado (padrão: atual)",
            type: ApplicationCommandOptionType.Channel,
            required: false
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
            return interaction.reply({ content: "❌ | Você não tem permissão para gerenciar canais.", flags: 64 });
        }

        const acao = interaction.options.getString("acao");
        const canal = interaction.options.getChannel("canal") || interaction.channel;
        const bloquear = acao === "on";

        try {
            await canal.permissionOverwrites.edit(interaction.guild.roles.everyone, {
                SendMessages: bloquear ? false : null
            });

            const embed = new EmbedBuilder()
                .setDescription(`${bloquear ? "🔒" : "🔓"} Canal ${canal} foi **${bloquear ? "bloqueado" : "desbloqueado"}** por ${interaction.user}!`)
                .setColor(bloquear ? "#FF0000" : "#00FF00")
                .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        } catch (err) {
            await interaction.reply({ content: `❌ | Erro: ${err.message}`, flags: 64 });
        }
    }
};
