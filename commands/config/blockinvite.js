const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { general } = require("../../DataBaseJson");

module.exports = {
    name: "blockinvite",
    description: "[ ⚙️ Config ] Bloqueia envio de convites de outros servidores!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "ativo",
            description: "Ativar ou desativar o bloqueio de convites",
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "✅ Ativar", value: "on" },
                { name: "❌ Desativar", value: "off" }
            ]
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
            return interaction.reply({ content: "❌ | Você precisa de `Gerenciar Servidor`.", flags: 64 });
        }

        const ativo = interaction.options.getString("ativo") === "on";
        general.set(`blockinvite_${interaction.guild.id}`, ativo);

        const embed = new EmbedBuilder()
            .setTitle(`${ativo ? "✅" : "❌"} Bloqueio de Convites ${ativo ? "Ativado" : "Desativado"}`)
            .setDescription(ativo ? "Convites de outros servidores serão deletados automaticamente." : "O bloqueio de convites foi desativado.")
            .setColor(ativo ? "#00FF00" : "#FF0000")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
