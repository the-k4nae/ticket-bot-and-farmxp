const {
    ApplicationCommandType,
    ApplicationCommandOptionType,
    EmbedBuilder,
    PermissionFlagsBits
} = require("discord.js");
const { getConfig, setConfig } = require("../../Functions/xpSystem");

module.exports = {
    name: "setroles",
    description: "[ ⚙️ XP ] Configure cargos automáticos por nível!",
    type: ApplicationCommandType.ChatInput,
    defaultMemberPermissions: PermissionFlagsBits.ManageRoles,
    options: [
        {
            name: "adicionar",
            description: "Vincular um cargo a um nível",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "nivel",
                    description: "Nível necessário para receber o cargo",
                    type: ApplicationCommandOptionType.Integer,
                    required: true,
                    min_value: 1
                },
                {
                    name: "cargo",
                    description: "Cargo a ser concedido",
                    type: ApplicationCommandOptionType.Role,
                    required: true
                }
            ]
        },
        {
            name: "remover",
            description: "Remover vínculo de cargo com nível",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "nivel",
                    description: "Nível do vínculo a remover",
                    type: ApplicationCommandOptionType.Integer,
                    required: true
                }
            ]
        },
        {
            name: "listar",
            description: "Ver todos os cargos configurados por nível",
            type: ApplicationCommandOptionType.Subcommand
        },
        {
            name: "opcoes",
            description: "Configurações gerais dos cargos de nível",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "remover_antigos",
                    description: "Remover cargos de níveis anteriores ao subir?",
                    type: ApplicationCommandOptionType.Boolean,
                    required: false
                }
            ]
        },
        {
            name: "multiplicador",
            description: "Definir multiplicador de XP para um cargo",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "cargo",
                    description: "Cargo que terá multiplicador de XP",
                    type: ApplicationCommandOptionType.Role,
                    required: true
                },
                {
                    name: "multiplicador",
                    description: "Valor do multiplicador (ex: 1.5 = +50%)",
                    type: ApplicationCommandOptionType.Number,
                    required: true,
                    min_value: 0.1,
                    max_value: 10
                }
            ]
        }
    ],
    run: async (client, interaction) => {
        const guildId = interaction.guild.id;
        const sub = interaction.options.getSubcommand();
        const config = getConfig(guildId);

        if (!config.cargosNivel) config.cargosNivel = [];
        if (!config.cargosMultiplicador) config.cargosMultiplicador = [];

        if (sub === "adicionar") {
            const nivel = interaction.options.getInteger("nivel");
            const cargo = interaction.options.getRole("cargo");

            const botMember = interaction.guild.members.me;
            if (botMember.roles.highest.position <= cargo.position) {
                return interaction.reply({
                    content: `❌ Não tenho permissão para gerenciar o cargo ${cargo}. Ele precisa estar abaixo do meu cargo mais alto.`,
                    flags: 64
                });
            }

            config.cargosNivel = config.cargosNivel.filter(cn => cn.nivel !== nivel);
            config.cargosNivel.push({ nivel, cargoId: cargo.id });
            config.cargosNivel.sort((a, b) => a.nivel - b.nivel);

            setConfig(guildId, config);

            const embed = new EmbedBuilder()
                .setTitle("✅ Cargo de Nível Configurado")
                .setColor("#00FF00")
                .setDescription(`O cargo ${cargo} será concedido ao atingir o **Nível ${nivel}**!`)
                .addFields({ name: "📋 Total de Cargos Configurados", value: `${config.cargosNivel.length}`, inline: true })
                .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
                .setTimestamp();

            return interaction.reply({ embeds: [embed], flags: 64 });
        }

        if (sub === "remover") {
            const nivel = interaction.options.getInteger("nivel");
            const antes = config.cargosNivel.length;
            config.cargosNivel = config.cargosNivel.filter(cn => cn.nivel !== nivel);

            if (config.cargosNivel.length === antes) {
                return interaction.reply({ content: `❌ Nenhum cargo configurado para o nível ${nivel}.`, flags: 64 });
            }

            setConfig(guildId, config);
            return interaction.reply({ content: `✅ Vínculo do Nível ${nivel} removido com sucesso!`, flags: 64 });
        }

        if (sub === "listar") {
            if (config.cargosNivel.length === 0) {
                return interaction.reply({ content: "❌ Nenhum cargo por nível configurado ainda.\nUse `/setroles adicionar` para começar.", flags: 64 });
            }

            const lista = config.cargosNivel
                .sort((a, b) => a.nivel - b.nivel)
                .map(cn => {
                    const cargo = interaction.guild.roles.cache.get(cn.cargoId);
                    return `> **Nível ${cn.nivel}** → ${cargo ? cargo : `~~<@&${cn.cargoId}>~~ (removido)`}`;
                }).join("\n");

            const multiLista = config.cargosMultiplicador.length > 0
                ? config.cargosMultiplicador.map(cm => {
                    const cargo = interaction.guild.roles.cache.get(cm.cargoId);
                    return `> ${cargo ? cargo : cm.cargoId} → \`${cm.multiplicador}x\` XP`;
                }).join("\n")
                : "Nenhum configurado";

            const embed = new EmbedBuilder()
                .setTitle("⚙️ Cargos por Nível")
                .setColor("#00FFFF")
                .addFields(
                    { name: "🎭 Cargos por Nível", value: lista, inline: false },
                    { name: "⚡ Multiplicadores de Cargo", value: multiLista, inline: false },
                    { name: "🗑️ Remover Cargos Antigos", value: config.removerCargosAntigos ? "✅ Ativado" : "❌ Desativado", inline: true }
                )
                .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
                .setTimestamp();

            return interaction.reply({ embeds: [embed], flags: 64 });
        }

        if (sub === "opcoes") {
            const removerAntigos = interaction.options.getBoolean("remover_antigos");
            if (removerAntigos !== null) config.removerCargosAntigos = removerAntigos;
            setConfig(guildId, config);
            return interaction.reply({
                content: `✅ Configurações atualizadas!\n> Remover cargos antigos: **${config.removerCargosAntigos ? "Sim" : "Não"}**`,
                flags: 64
            });
        }

        if (sub === "multiplicador") {
            const cargo = interaction.options.getRole("cargo");
            const multiplicador = interaction.options.getNumber("multiplicador");

            config.cargosMultiplicador = config.cargosMultiplicador.filter(cm => cm.cargoId !== cargo.id);
            if (multiplicador !== 1) {
                config.cargosMultiplicador.push({ cargoId: cargo.id, multiplicador });
            }

            setConfig(guildId, config);
            return interaction.reply({
                content: `✅ Membros com o cargo ${cargo} ganharão **${multiplicador}x** XP por mensagem!`,
                flags: 64
            });
        }
    }
};
