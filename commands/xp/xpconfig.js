const {
    ApplicationCommandType,
    ApplicationCommandOptionType,
    EmbedBuilder,
    PermissionFlagsBits
} = require("discord.js");
const { getConfig, setConfig } = require("../../Functions/xpSystem");

module.exports = {
    name: "xpconfig",
    description: "[ ⚙️ XP ] Configure o sistema de XP do servidor!",
    type: ApplicationCommandType.ChatInput,
    defaultMemberPermissions: PermissionFlagsBits.ManageGuild,
    options: [
        {
            name: "status",
            description: "Ativar ou desativar o sistema de XP",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "ativo",
                    description: "Ativar o sistema?",
                    type: ApplicationCommandOptionType.Boolean,
                    required: true
                }
            ]
        },
        {
            name: "multiplicador",
            description: "Ajuste global de ganho de XP",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "valor",
                    description: "Multiplicador global (ex: 2.0 = XP em dobro)",
                    type: ApplicationCommandOptionType.Number,
                    required: true,
                    min_value: 0.1,
                    max_value: 10
                }
            ]
        },
        {
            name: "canal",
            description: "Gerenciar canais para XP",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "acao",
                    description: "Ação a realizar",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                    choices: [
                        { name: "✅ Adicionar à whitelist", value: "whitelist_add" },
                        { name: "❌ Remover da whitelist", value: "whitelist_rem" },
                        { name: "🚫 Adicionar à blacklist", value: "blacklist_add" },
                        { name: "✔️ Remover da blacklist", value: "blacklist_rem" },
                        { name: "🔄 Limpar whitelist", value: "clear_white" },
                        { name: "🔄 Limpar blacklist", value: "clear_black" }
                    ]
                },
                {
                    name: "canal",
                    description: "Canal a gerenciar",
                    type: ApplicationCommandOptionType.Channel,
                    required: false
                }
            ]
        },
        {
            name: "blacklist",
            description: "Gerenciar usuários na blacklist de XP",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "acao",
                    description: "Adicionar ou remover da blacklist",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                    choices: [
                        { name: "🚫 Bloquear usuário", value: "add" },
                        { name: "✅ Desbloquear usuário", value: "rem" }
                    ]
                },
                {
                    name: "usuario",
                    description: "Usuário a gerenciar",
                    type: ApplicationCommandOptionType.User,
                    required: true
                }
            ]
        },
        {
            name: "voz",
            description: "Configurar XP por voz",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "ativo",
                    description: "Ativar XP em chamadas de voz?",
                    type: ApplicationCommandOptionType.Boolean,
                    required: false
                },
                {
                    name: "multiplicador",
                    description: "Multiplicador de XP de voz",
                    type: ApplicationCommandOptionType.Number,
                    required: false,
                    min_value: 0.1,
                    max_value: 10
                }
            ]
        },
        {
            name: "evento",
            description: "Criar/remover evento de XP temporário",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "acao",
                    description: "Criar ou remover evento",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                    choices: [
                        { name: "🎉 Criar evento", value: "criar" },
                        { name: "🗑️ Remover evento", value: "remover" },
                        { name: "📋 Listar eventos", value: "listar" }
                    ]
                },
                {
                    name: "nome",
                    description: "Nome do evento",
                    type: ApplicationCommandOptionType.String,
                    required: false
                },
                {
                    name: "multiplicador",
                    description: "Multiplicador do evento",
                    type: ApplicationCommandOptionType.Number,
                    required: false,
                    min_value: 1.1,
                    max_value: 10
                },
                {
                    name: "horas",
                    description: "Duração do evento em horas",
                    type: ApplicationCommandOptionType.Integer,
                    required: false,
                    min_value: 1,
                    max_value: 168
                }
            ]
        },
        {
            name: "ver",
            description: "Ver configuração completa do sistema de XP",
            type: ApplicationCommandOptionType.Subcommand
        },
        {
            name: "resetar",
            description: "Resetar XP de um usuário",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "usuario",
                    description: "Usuário a resetar",
                    type: ApplicationCommandOptionType.User,
                    required: true
                }
            ]
        }
    ],
    run: async (client, interaction) => {
        const guildId = interaction.guild.id;
        const sub = interaction.options.getSubcommand();
        const config = getConfig(guildId);

        if (!config.canaisPermitidos) config.canaisPermitidos = [];
        if (!config.canaisBlacklist) config.canaisBlacklist = [];
        if (!config.usersBlacklist) config.usersBlacklist = [];
        if (!config.eventos) config.eventos = [];

        if (sub === "status") {
            config.ativo = interaction.options.getBoolean("ativo");
            setConfig(guildId, config);
            return interaction.reply({
                content: `✅ Sistema de XP **${config.ativo ? "ativado" : "desativado"}** com sucesso!`,
                flags: 64
            });
        }

        if (sub === "multiplicador") {
            config.multiplicador = interaction.options.getNumber("valor");
            setConfig(guildId, config);
            return interaction.reply({
                content: `✅ Multiplicador global de XP definido para **${config.multiplicador}x**!`,
                flags: 64
            });
        }

        if (sub === "canal") {
            const acao = interaction.options.getString("acao");
            const canal = interaction.options.getChannel("canal");

            if (acao === "clear_white") {
                config.canaisPermitidos = [];
                setConfig(guildId, config);
                return interaction.reply({ content: "✅ Whitelist de canais limpa! XP será válido em todos os canais.", flags: 64 });
            }
            if (acao === "clear_black") {
                config.canaisBlacklist = [];
                setConfig(guildId, config);
                return interaction.reply({ content: "✅ Blacklist de canais limpa!", flags: 64 });
            }

            if (!canal) return interaction.reply({ content: "❌ Informe um canal.", flags: 64 });

            if (acao === "whitelist_add") {
                if (!config.canaisPermitidos.includes(canal.id)) config.canaisPermitidos.push(canal.id);
                setConfig(guildId, config);
                return interaction.reply({ content: `✅ ${canal} adicionado à **whitelist** de XP!`, flags: 64 });
            }
            if (acao === "whitelist_rem") {
                config.canaisPermitidos = config.canaisPermitidos.filter(id => id !== canal.id);
                setConfig(guildId, config);
                return interaction.reply({ content: `✅ ${canal} removido da whitelist!`, flags: 64 });
            }
            if (acao === "blacklist_add") {
                if (!config.canaisBlacklist.includes(canal.id)) config.canaisBlacklist.push(canal.id);
                setConfig(guildId, config);
                return interaction.reply({ content: `✅ ${canal} adicionado à **blacklist** de XP. Usuários não ganharão XP lá.`, flags: 64 });
            }
            if (acao === "blacklist_rem") {
                config.canaisBlacklist = config.canaisBlacklist.filter(id => id !== canal.id);
                setConfig(guildId, config);
                return interaction.reply({ content: `✅ ${canal} removido da blacklist!`, flags: 64 });
            }
        }

        if (sub === "blacklist") {
            const acao = interaction.options.getString("acao");
            const usuario = interaction.options.getUser("usuario");

            if (acao === "add") {
                if (!config.usersBlacklist.includes(usuario.id)) config.usersBlacklist.push(usuario.id);
                setConfig(guildId, config);
                return interaction.reply({ content: `✅ ${usuario} foi adicionado à blacklist de XP.`, flags: 64 });
            }
            if (acao === "rem") {
                config.usersBlacklist = config.usersBlacklist.filter(id => id !== usuario.id);
                setConfig(guildId, config);
                return interaction.reply({ content: `✅ ${usuario} foi removido da blacklist de XP.`, flags: 64 });
            }
        }

        if (sub === "voz") {
            if (!config.voz) config.voz = { ativo: true, multiplicador: 1.0 };
            const ativo = interaction.options.getBoolean("ativo");
            const multi = interaction.options.getNumber("multiplicador");
            if (ativo !== null) config.voz.ativo = ativo;
            if (multi !== null) config.voz.multiplicador = multi;
            setConfig(guildId, config);
            return interaction.reply({
                content: `✅ XP de voz: **${config.voz.ativo ? "ativado" : "desativado"}** · Multiplicador: **${config.voz.multiplicador}x**`,
                flags: 64
            });
        }

        if (sub === "evento") {
            const acao = interaction.options.getString("acao");

            if (acao === "listar") {
                const agora = Date.now();
                const ativos = config.eventos.filter(e => e.ativo && agora <= e.fim);
                const expirados = config.eventos.filter(e => !e.ativo || agora > e.fim);

                const embed = new EmbedBuilder()
                    .setTitle("🎉 Eventos de XP")
                    .setColor("#FFD700")
                    .addFields(
                        {
                            name: "✅ Eventos Ativos",
                            value: ativos.length > 0
                                ? ativos.map(e => `> **${e.nome}** · ${e.multiplicador}x · Expira <t:${Math.floor(e.fim / 1000)}:R>`).join("\n")
                                : "Nenhum evento ativo",
                            inline: false
                        },
                        {
                            name: "⏰ Eventos Expirados",
                            value: expirados.length > 0
                                ? expirados.map(e => `> ~~${e.nome}~~ · ${e.multiplicador}x`).join("\n")
                                : "Nenhum",
                            inline: false
                        }
                    )
                    .setTimestamp();
                return interaction.reply({ embeds: [embed], flags: 64 });
            }

            if (acao === "criar") {
                const nome = interaction.options.getString("nome") || "Evento de XP";
                const multi = interaction.options.getNumber("multiplicador") || 2;
                const horas = interaction.options.getInteger("horas") || 24;
                const agora = Date.now();
                const fim = agora + horas * 3600000;

                config.eventos.push({ nome, multiplicador: multi, inicio: agora, fim, ativo: true });
                if (config.eventos.length > 5) config.eventos = config.eventos.slice(-5);
                setConfig(guildId, config);

                return interaction.reply({
                    content: `🎉 Evento **${nome}** criado! XP **${multi}x** por **${horas}h**!\nExpira <t:${Math.floor(fim / 1000)}:R>`,
                    flags: 64
                });
            }

            if (acao === "remover") {
                config.eventos = [];
                setConfig(guildId, config);
                return interaction.reply({ content: "✅ Todos os eventos foram removidos!", flags: 64 });
            }
        }

        if (sub === "resetar") {
            const { xpDb } = require("../../Functions/xpSystem");
            const usuario = interaction.options.getUser("usuario");
            xpDb.delete(`${guildId}.users.${usuario.id}`);
            return interaction.reply({ content: `✅ XP de ${usuario} resetado com sucesso!`, flags: 64 });
        }

        if (sub === "ver") {
            const agora = Date.now();
            const eventosAtivos = config.eventos.filter(e => e.ativo && agora <= e.fim);

            const embed = new EmbedBuilder()
                .setTitle("⚙️ Configuração do Sistema de XP")
                .setColor("#00FFFF")
                .addFields(
                    { name: "🔌 Status", value: config.ativo ? "✅ Ativado" : "❌ Desativado", inline: true },
                    { name: "⚡ Multiplicador Global", value: `${config.multiplicador || 1}x`, inline: true },
                    { name: "🎙️ XP de Voz", value: config.voz?.ativo ? `✅ ${config.voz?.multiplicador || 1}x` : "❌ Desativado", inline: true },
                    { name: "📢 Canal de Level Up", value: config.levelUpCanal ? `<#${config.levelUpCanal}>` : "Não configurado", inline: true },
                    { name: "🎭 Cargos por Nível", value: `${(config.cargosNivel || []).length} configurados`, inline: true },
                    { name: "🗑️ Remover Cargos Antigos", value: config.removerCargosAntigos ? "✅ Sim" : "❌ Não", inline: true },
                    { name: "✅ Whitelist de Canais", value: config.canaisPermitidos.length > 0 ? config.canaisPermitidos.map(id => `<#${id}>`).join(", ") : "Todos os canais", inline: false },
                    { name: "🚫 Blacklist de Canais", value: config.canaisBlacklist.length > 0 ? config.canaisBlacklist.map(id => `<#${id}>`).join(", ") : "Nenhum", inline: false },
                    { name: "🎉 Eventos Ativos", value: eventosAtivos.length > 0 ? eventosAtivos.map(e => `**${e.nome}** (${e.multiplicador}x)`).join(", ") : "Nenhum", inline: false },
                    { name: "🚷 Usuários Bloqueados", value: `${config.usersBlacklist.length} usuário(s)`, inline: true }
                )
                .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
                .setTimestamp();

            return interaction.reply({ embeds: [embed], flags: 64 });
        }
    }
};
