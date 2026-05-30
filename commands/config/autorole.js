const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { general } = require("../../DataBaseJson");

module.exports = {
    name: "autorole",
    description: "[ ⚙️ Config ] Define um cargo automático para novos membros!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "cargo",
            description: "Cargo a ser dado automaticamente",
            type: ApplicationCommandOptionType.Role,
            required: false
        },
        {
            name: "remover",
            description: "Remover o autorole configurado?",
            type: ApplicationCommandOptionType.Boolean,
            required: false
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
            return interaction.reply({ content: "❌ | Você precisa de `Gerenciar Cargos` para usar este comando.", flags: 64 });
        }

        const cargo = interaction.options.getRole("cargo");
        const remover = interaction.options.getBoolean("remover");

        if (remover) {
            general.delete(`autorole_${interaction.guild.id}`);
            return interaction.reply({ content: "✅ | Autorole removido com sucesso.", flags: 64 });
        }

        if (!cargo) return interaction.reply({ content: "❌ | Informe um cargo.", flags: 64 });

        general.set(`autorole_${interaction.guild.id}`, cargo.id);

        const embed = new EmbedBuilder()
            .setTitle("✅ Autorole Configurado")
            .addFields({ name: "🎭 Cargo", value: `${cargo}`, inline: true })
            .setDescription("Novos membros receberão este cargo automaticamente.")
            .setColor("#00FF00")
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
