const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    StringSelectMenuBuilder,
    ChannelSelectMenuBuilder,
    RoleSelectMenuBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ChannelType
} = require("discord.js");

const { general } = require("../DataBaseJson");
const { getConfig, setConfig } = require("./xpSystem");

function safeRespond(interaction, data) {
    if (interaction.isModalSubmit() || interaction.replied || interaction.deferred) {
        return interaction.reply({ ...data, flags: 64 });
    }
    return interaction.update(data);
}

async function painelConfigurar(interaction, client) {
    const guildId = interaction.guild.id;
    const xp = getConfig(guildId);

    const logsGeral = general.get(`logs.canal_${guildId}`);
    const welcome   = general.get(`welcome.canal_${guildId}`);
    const sugestoes = general.get("ticket.definicoes.sugestoes");
    const autorole  = general.get(`autorole_${guildId}`);
    const blockInv  = general.get(`blockinvite_${guildId}`) || false;
    const blockLink = general.get(`blocklink_${guildId}`) || false;

    const embed = new EmbedBuilder()
        .setAuthor({ name: `${interaction.guild.name} — Painel de Configurações`, iconURL: interaction.guild.iconURL() })
        .setDescription(`-# Olá ${interaction.user}, bem-vindo ao painel de configurações. Selecione uma categoria abaixo.`)
        .setColor("#00FFFF")
        .addFields(
            {
                name: "📋 Geral",
                value: [
                    `**Logs:** ${logsGeral ? `<#${logsGeral}>` : "`🔴 Não configurado`"}`,
                    `**Boas-vindas:** ${welcome ? `<#${welcome}>` : "`🔴 Não configurado`"}`,
                    `**Sugestões:** ${sugestoes ? `<#${sugestoes}>` : "`🔴 Não configurado`"}`,
                    `**Autorole:** ${autorole ? `<@&${autorole}>` : "`🔴 Não configurado`"}`,
                ].join("\n"),
                inline: true
            },
            {
                name: "🛡️ Proteção",
                value: [
                    `**Block Invite:** ${blockInv ? "`🟢 Ativo`" : "`🔴 Inativo`"}`,
                    `**Block Link:** ${blockLink ? "`🟢 Ativo`" : "`🔴 Inativo`"}`,
                ].join("\n"),
                inline: true
            },
            {
                name: "⭐ Sistema de XP",
                value: [
                    `**Sistema:** ${xp.ativo ? "`🟢 Ativo`" : "`🔴 Inativo`"}`,
                    `**Multiplicador:** \`${xp.multiplicador}x\``,
                    `**XP por Voz:** ${xp.voz?.ativo ? "`🟢 Ativo`" : "`🔴 Inativo`"}`,
                    `**Canal level up:** ${xp.levelUpCanal ? `<#${xp.levelUpCanal}>` : "`Mesmo canal`"}`,
                ].join("\n"),
                inline: false
            }
        )
        .setFooter({ text: `${interaction.guild.name}`, iconURL: interaction.guild.iconURL() })
        .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("cfg_geral").setLabel("Geral").setEmoji("📋").setStyle(1),
        new ButtonBuilder().setCustomId("cfg_protecao").setLabel("Proteção").setEmoji("🛡️").setStyle(1),
        new ButtonBuilder().setCustomId("cfg_xp").setLabel("Sistema XP").setEmoji("⭐").setStyle(1),
        new ButtonBuilder().setCustomId("cfg_anuncio").setLabel("Anúncio").setEmoji("📢").setStyle(2),
    );

    if (interaction.message) {
        interaction.update({ embeds: [embed], components: [row], flags: 64 });
    } else {
        interaction.reply({ embeds: [embed], components: [row], flags: 64 });
    }
}
async function painelGeral(interaction, client) {
    const guildId = interaction.guild.id;

    const logsGeral = general.get(`logs.canal_${guildId}`);
    const welcome   = general.get(`welcome.canal_${guildId}`);
    const imgWelc   = general.get(`welcome.imagem_${guildId}`);
    const sugestoes = general.get("ticket.definicoes.sugestoes");
    const autorole  = general.get(`autorole_${guildId}`);

    const embed = new EmbedBuilder()
        .setAuthor({ name: `${interaction.guild.name} — Configurações Gerais`, iconURL: interaction.guild.iconURL() })
        .setDescription(`-# Configure os canais e cargos essenciais do servidor`)
        .setColor("#00FFFF")
        .addFields(
            { name: "📋 Canal de Logs",      value: logsGeral ? `<#${logsGeral}>` : "`🔴 Não configurado`",  inline: true },
            { name: "👋 Canal de Boas-vindas", value: welcome ? `<#${welcome}>` : "`🔴 Não configurado`",   inline: true },
            { name: "🖼️ Imagem Boas-vindas",   value: imgWelc ? `[Ver imagem](${imgWelc})` : "`🔴 Não configurada`", inline: true },
            { name: "💡 Canal de Sugestões",  value: sugestoes ? `<#${sugestoes}>` : "`🔴 Não configurado`", inline: true },
            { name: "🎭 Autorole",            value: autorole ? `<@&${autorole}>` : "`🔴 Não configurado`",  inline: true },
        )
        .setFooter({ text: `${interaction.guild.name}`, iconURL: interaction.guild.iconURL() })
        .setTimestamp();

    const selectMenu = new StringSelectMenuBuilder()
        .setCustomId("cfg_geral_select")
        .setPlaceholder("O que deseja configurar?")
        .addOptions(
            { label: "Canal de Logs",       description: logsGeral ? `Atual: #logs` : "Não configurado", emoji: "📋", value: "cfg_set_logs" },
            { label: "Canal de Boas-vindas", description: welcome ? "Configurado" : "Não configurado",  emoji: "👋", value: "cfg_set_welcome" },
            { label: "Canal de Sugestões",  description: sugestoes ? "Configurado" : "Não configurado", emoji: "💡", value: "cfg_set_sugestoes" },
            { label: "Autorole",            description: autorole ? "Configurado" : "Não configurado",  emoji: "🎭", value: "cfg_set_autorole" },
            { label: "Imagem Boas-vindas",  description: imgWelc ? "Configurada" : "Não configurada",   emoji: "🖼️", value: "cfg_set_welcome_img" },
        );

    const row  = new ActionRowBuilder().addComponents(selectMenu);
    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("cfg_voltar").setEmoji("1246953097033416805").setStyle(2)
    );

    safeRespond(interaction, { embeds: [embed], components: [row, row2], flags: 64 });
}
async function painelProtecao(interaction, client) {
    const guildId  = interaction.guild.id;
    const blockInv = general.get(`blockinvite_${guildId}`) || false;
    const blockLink= general.get(`blocklink_${guildId}`) || false;

    const embed = new EmbedBuilder()
        .setAuthor({ name: `${interaction.guild.name} — Configurações de Proteção`, iconURL: interaction.guild.iconURL() })
        .setDescription(`-# Ative ou desative as proteções automáticas do servidor`)
        .setColor("#00FFFF")
        .addFields(
            { name: "🚫 Block Invite", value: blockInv ? "`🟢 Ativo` — Convites externos são deletados automaticamente." : "`🔴 Inativo`", inline: false },
            { name: "🔗 Block Link",   value: blockLink ? "`🟢 Ativo` — Links são deletados automaticamente." : "`🔴 Inativo`", inline: false },
        )
        .setFooter({ text: `${interaction.guild.name}`, iconURL: interaction.guild.iconURL() })
        .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId("cfg_toggle_blockinvite")
            .setLabel(blockInv ? "Desativar Block Invite" : "Ativar Block Invite")
            .setEmoji(blockInv ? "1236021106662707251" : "1236021048470933575")
            .setStyle(blockInv ? 4 : 3),
        new ButtonBuilder()
            .setCustomId("cfg_toggle_blocklink")
            .setLabel(blockLink ? "Desativar Block Link" : "Ativar Block Link")
            .setEmoji(blockLink ? "1236021106662707251" : "1236021048470933575")
            .setStyle(blockLink ? 4 : 3),
    );

    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("cfg_voltar").setEmoji("1246953097033416805").setStyle(2)
    );

    safeRespond(interaction, { embeds: [embed], components: [row, row2], flags: 64 });
}
async function painelXP(interaction, client) {
    const guildId = interaction.guild.id;
    const xp = getConfig(guildId);

    const cargos = (xp.cargosNivel || []).sort((a, b) => a.nivel - b.nivel);
    const listaCargos = cargos.length > 0
        ? cargos.slice(0, 5).map(c => `Nível **${c.nivel}** → <@&${c.cargoId}>`).join("\n") + (cargos.length > 5 ? `\n*...e mais ${cargos.length - 5}*` : "")
        : "`Nenhum cargo configurado`";

    const whitelist = xp.canaisPermitidos || [];
    const blacklist = xp.canaisBlacklist || [];

    const embed = new EmbedBuilder()
        .setAuthor({ name: `${interaction.guild.name} — Sistema de XP`, iconURL: interaction.guild.iconURL() })
        .setDescription(`-# Configure o sistema de XP e níveis do servidor`)
        .setColor("#00FFFF")
        .addFields(
            { name: "⚙️ Status",        value: xp.ativo ? "`🟢 Ativo`" : "`🔴 Inativo`",                              inline: true },
            { name: "✖️ Multiplicador", value: `\`${xp.multiplicador}x\``,                                            inline: true },
            { name: "🎙️ XP por Voz",   value: xp.voz?.ativo ? "`🟢 Ativo`" : "`🔴 Inativo`",                          inline: true },
            { name: "📢 Canal Level Up", value: xp.levelUpCanal ? `<#${xp.levelUpCanal}>` : "`Mesmo canal`",           inline: true },
            { name: "✅ Whitelist",      value: whitelist.length > 0 ? `\`${whitelist.length} canal(is)\`` : "`Todos`", inline: true },
            { name: "🚫 Blacklist",      value: blacklist.length > 0 ? `\`${blacklist.length} canal(is)\`` : "`Nenhum`",inline: true },
            { name: "🏆 Cargos por Nível", value: listaCargos, inline: false },
        )
        .setFooter({ text: `${interaction.guild.name}`, iconURL: interaction.guild.iconURL() })
        .setTimestamp();

    const selectMenu = new StringSelectMenuBuilder()
        .setCustomId("cfg_xp_select")
        .setPlaceholder("O que deseja configurar no XP?")
        .addOptions(
            { label: "Status do sistema",    description: xp.ativo ? "Sistema está ativo" : "Sistema está inativo",     emoji: "⚙️",  value: "cfg_xp_status" },
            { label: "Multiplicador",        description: `Atual: ${xp.multiplicador}x`,                                emoji: "✖️",  value: "cfg_xp_multi" },
            { label: "Canal de Level Up",    description: xp.levelUpCanal ? "Configurado" : "Usa o canal da mensagem",  emoji: "📢",  value: "cfg_xp_levelup_canal" },
            { label: "XP por Voz",           description: xp.voz?.ativo ? "Ativo" : "Inativo",                          emoji: "🎙️", value: "cfg_xp_voz" },
            { label: "Whitelist de canais",  description: `${whitelist.length} canal(is) na whitelist`,                  emoji: "✅",  value: "cfg_xp_whitelist" },
            { label: "Blacklist de canais",  description: `${blacklist.length} canal(is) na blacklist`,                  emoji: "🚫",  value: "cfg_xp_blacklist" },
            { label: "Cargos por nível",     description: `${cargos.length} cargo(s) configurado(s)`,                   emoji: "🏆",  value: "cfg_xp_cargos" },
        );

    const row  = new ActionRowBuilder().addComponents(selectMenu);
    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("cfg_voltar").setEmoji("1246953097033416805").setStyle(2)
    );

    safeRespond(interaction, { embeds: [embed], components: [row, row2], flags: 64 });
}

async function painelCargosNivel(interaction, client) {
    const guildId = interaction.guild.id;
    const xp = getConfig(guildId);
    const cargos = (xp.cargosNivel || []).sort((a, b) => a.nivel - b.nivel);

    const lista = cargos.length > 0
        ? cargos.map(c => `**Nível ${c.nivel}** → <@&${c.cargoId}>`).join("\n")
        : "`Nenhum cargo de nível configurado.`";

    const embed = new EmbedBuilder()
        .setAuthor({ name: `${interaction.guild.name} — Cargos por Nível`, iconURL: interaction.guild.iconURL() })
        .setDescription(`-# Configure os cargos que os membros recebem ao subir de nível\n\n${lista}`)
        .setColor("#00FFFF")
        .setFooter({ text: `${interaction.guild.name}`, iconURL: interaction.guild.iconURL() })
        .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("cfg_xp_cargo_add").setLabel("Adicionar").setEmoji("1246953350067388487").setStyle(3),
        new ButtonBuilder().setCustomId("cfg_xp_cargo_rem").setLabel("Remover").setEmoji("1246953338541441036").setStyle(4).setDisabled(cargos.length === 0),
        new ButtonBuilder().setCustomId("cfg_xp").setEmoji("1246953097033416805").setStyle(2),
    );

    safeRespond(interaction, { embeds: [embed], components: [row], flags: 64 });
}
async function painelAnuncio(interaction, client) {
    const embed = new EmbedBuilder()
        .setAuthor({ name: `${interaction.guild.name} — Anúncio`, iconURL: interaction.guild.iconURL() })
        .setDescription(`-# Envie um anúncio em texto simples ou em embed personalizado`)
        .setColor("#00FFFF")
        .addFields(
            { name: "📝 Texto",  value: "Mensagem simples, com opção de mencionar @everyone.", inline: true },
            { name: "🎨 Embed",  value: "Embed completamente personalizado com título, cor, imagens e mais.", inline: true },
        )
        .setFooter({ text: `${interaction.guild.name}`, iconURL: interaction.guild.iconURL() })
        .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("cfg_anuncio_texto").setLabel("Anúncio em Texto").setEmoji("📝").setStyle(1),
        new ButtonBuilder().setCustomId("cfg_anuncio_embed").setLabel("Anúncio em Embed").setEmoji("🎨").setStyle(1),
        new ButtonBuilder().setCustomId("cfg_voltar").setEmoji("1246953097033416805").setStyle(2),
    );

    safeRespond(interaction, { embeds: [embed], components: [row], flags: 64 });
}

module.exports = {
    painelConfigurar,
    painelGeral,
    painelProtecao,
    painelXP,
    painelCargosNivel,
    painelAnuncio,
};
