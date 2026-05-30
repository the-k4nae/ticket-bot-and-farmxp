const {
    ApplicationCommandType,
    ApplicationCommandOptionType,
    EmbedBuilder,
    PermissionFlagsBits
} = require("discord.js");
const { getConfig, setConfig } = require("../../Functions/xpSystem");

module.exports = {
    name: "setlevelup",
    description: "[ ⚙️ XP ] Configure as mensagens de level up!",
    type: ApplicationCommandType.ChatInput,
    defaultMemberPermissions: PermissionFlagsBits.ManageGuild,
    options: [
        {
            name: "canal",
            description: "Canal onde os level ups serão anunciados",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "canal",
                    description: "Canal de anúncio (deixe vazio para desativar)",
                    type: ApplicationCommandOptionType.Channel,
                    required: false
                }
            ]
        },
        {
            name: "embed",
            description: "Personalize o embed de level up",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "titulo",
                    description: "Título do embed. Use {user}, {level}, {xp}",
                    type: ApplicationCommandOptionType.String,
                    required: false
                },
                {
                    name: "descricao",
                    description: "Descrição do embed. Use {user}, {level}, {xp}",
                    type: ApplicationCommandOptionType.String,
                    required: false
                },
                {
                    name: "cor",
                    description: "Cor do embed em HEX (ex: #00FFFF)",
                    type: ApplicationCommandOptionType.String,
                    required: false
                },
                {
                    name: "footer",
                    description: "Texto do rodapé",
                    type: ApplicationCommandOptionType.String,
                    required: false
                },
                {
                    name: "imagem",
                    description: "URL da imagem principal",
                    type: ApplicationCommandOptionType.String,
                    required: false
                },
                {
                    name: "thumbnail",
                    description: "Mostrar foto do usuário como thumbnail?",
                    type: ApplicationCommandOptionType.Boolean,
                    required: false
                },
                {
                    name: "timestamp",
                    description: "Mostrar data/hora?",
                    type: ApplicationCommandOptionType.Boolean,
                    required: false
                },
                {
                    name: "tipo",
                    description: "Tipo de mensagem",
                    type: ApplicationCommandOptionType.String,
                    required: false,
                    choices: [
                        { name: "📋 Embed", value: "embed" },
                        { name: "💬 Texto simples", value: "texto" }
                    ]
                },
                {
                    name: "texto",
                    description: "Texto (se tipo = texto). Use {user}, {level}, {xp}",
                    type: ApplicationCommandOptionType.String,
                    required: false
                }
            ]
        },
        {
            name: "ver",
            description: "Ver configuração atual de level up",
            type: ApplicationCommandOptionType.Subcommand
        },
        {
            name: "testar",
            description: "Testar o anúncio de level up",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "nivel",
                    description: "Nível a testar",
                    type: ApplicationCommandOptionType.Integer,
                    required: false,
                    min_value: 1
                }
            ]
        }
    ],
    run: async (client, interaction) => {
        const guildId = interaction.guild.id;
        const sub = interaction.options.getSubcommand();
        const config = getConfig(guildId);

        if (sub === "canal") {
            const canal = interaction.options.getChannel("canal");
            if (!canal) {
                config.levelUpCanal = null;
                setConfig(guildId, config);
                return interaction.reply({ content: "✅ Anúncios de level up **desativados**.", flags: 64 });
            }
            config.levelUpCanal = canal.id;
            setConfig(guildId, config);
            return interaction.reply({
                content: `✅ Anúncios de level up serão enviados em ${canal}!`,
                flags: 64
            });
        }

        if (sub === "embed") {
            const opts = interaction.options;
            const cfg = config.levelUpConfig || {};

            if (opts.getString("titulo")) cfg.titulo = opts.getString("titulo");
            if (opts.getString("descricao")) cfg.descricao = opts.getString("descricao");
            if (opts.getString("cor")) cfg.cor = opts.getString("cor");
            if (opts.getString("footer")) cfg.footer = opts.getString("footer");
            if (opts.getString("imagem")) cfg.imagem = opts.getString("imagem");
            if (opts.getBoolean("thumbnail") !== null) cfg.thumbnail = opts.getBoolean("thumbnail");
            if (opts.getBoolean("timestamp") !== null) cfg.timestamp = opts.getBoolean("timestamp");
            if (opts.getString("tipo")) cfg.tipo = opts.getString("tipo");
            if (opts.getString("texto")) cfg.texto = opts.getString("texto");

            config.levelUpConfig = cfg;
            setConfig(guildId, config);

            const embed = new EmbedBuilder()
                .setTitle("✅ Configuração de Level Up Atualizada")
                .setColor(cfg.cor || "#00FFFF")
                .addFields(
                    { name: "Tipo", value: cfg.tipo || "embed", inline: true },
                    { name: "Título", value: cfg.titulo || "🎉 Level Up!", inline: true },
                    { name: "Descrição", value: cfg.descricao || "{user} subiu para Nível {level}!", inline: false },
                    { name: "Canal", value: config.levelUpCanal ? `<#${config.levelUpCanal}>` : "Não configurado", inline: true }
                )
                .setFooter({ text: "Use /setlevelup testar para testar o anúncio" })
                .setTimestamp();

            return interaction.reply({ embeds: [embed], flags: 64 });
        }

        if (sub === "ver") {
            const cfg = config.levelUpConfig || {};
            const embed = new EmbedBuilder()
                .setTitle("⚙️ Configuração Atual de Level Up")
                .setColor("#00FFFF")
                .addFields(
                    { name: "📢 Canal", value: config.levelUpCanal ? `<#${config.levelUpCanal}>` : "❌ Não configurado", inline: true },
                    { name: "📋 Tipo", value: cfg.tipo || "embed", inline: true },
                    { name: "🎨 Cor", value: cfg.cor || "#00FFFF", inline: true },
                    { name: "📝 Título", value: cfg.titulo || "🎉 Level Up!", inline: false },
                    { name: "💬 Descrição", value: cfg.descricao || "{user} subiu para Nível {level}!", inline: false },
                    { name: "🔽 Footer", value: cfg.footer || "Sistema de XP", inline: false },
                )
                .addFields({ name: "📌 Variáveis disponíveis", value: "`{user}` `{level}` `{xp}` `{username}`", inline: false })
                .setTimestamp();
            return interaction.reply({ embeds: [embed], flags: 64 });
        }

        if (sub === "testar") {
            if (!config.levelUpCanal) {
                return interaction.reply({ content: "❌ Configure primeiro o canal com `/setlevelup canal`.", flags: 64 });
            }
            const nivel = interaction.options.getInteger("nivel") || 5;
            const { anunciarLevelUp } = require("../../Functions/xpSystem");
            const { EmbedBuilder: EB } = require("discord.js");
            const cfg = config.levelUpConfig || {};
            const canal = interaction.guild.channels.cache.get(config.levelUpCanal);
            if (!canal) return interaction.reply({ content: "❌ Canal não encontrado.", flags: 64 });

            function res(txt) {
                return txt
                    .replace(/{user}/g, `<@${interaction.user.id}>`)
                    .replace(/{username}/g, interaction.user.username)
                    .replace(/{level}/g, nivel)
                    .replace(/{xp}/g, "1500");
            }

            const embed = new EB()
                .setColor(cfg.cor || "#00FFFF")
                .setTitle(res(cfg.titulo || "🎉 Level Up!"))
                .setDescription(res(cfg.descricao || "{user} subiu para o **Nível {level}**! 🚀"));
            if (cfg.thumbnail !== false) embed.setThumbnail(interaction.user.displayAvatarURL());
            if (cfg.footer) embed.setFooter({ text: res(cfg.footer), iconURL: interaction.guild.iconURL() });
            if (cfg.timestamp !== false) embed.setTimestamp();

            await canal.send({ embeds: [embed] });
            return interaction.reply({ content: `✅ Anúncio de teste enviado em ${canal}!`, flags: 64 });
        }
    }
};
