const { JsonDatabase } = require("wio.db");
const { EmbedBuilder, ChannelType } = require("discord.js");

const xpDb = new JsonDatabase({ databasePath: "./DataBaseJson/xp.json" });
const xpConfig = new JsonDatabase({ databasePath: "./DataBaseJson/xpConfig.json" });

const XP_BASE = 100;
const XP_MIN_MSG = 15;
const XP_MAX_MSG = 40;
const COOLDOWN_MSG = 20000;
const VOICE_XP_INTERVAL = 60;
const VOICE_XP_AMOUNT = 10;
const MIN_MSG_LENGTH = 4;

const cooldownCache = new Map();
const lastMsgCache = new Map();
const voiceTracking = new Map();

function xpParaNivel(level) {
    if (level <= 0) return 0;
    return Math.floor(XP_BASE * Math.pow(level, 2));
}

function xpAcumuladoParaNivel(level) {
    let total = 0;
    for (let i = 1; i <= level; i++) {
        total += xpParaNivel(i);
    }
    return total;
}

function calcularNivel(xpTotal) {
    let nivel = 0;
    let xpAcumulado = 0;
    while (true) {
        const proximo = xpParaNivel(nivel + 1);
        if (xpAcumulado + proximo > xpTotal) break;
        xpAcumulado += proximo;
        nivel++;
    }
    return nivel;
}

function progressoNivel(xpTotal) {
    const nivel = calcularNivel(xpTotal);
    const xpUsado = xpAcumuladoParaNivel(nivel);
    const xpAtual = xpTotal - xpUsado;
    const xpProximo = xpParaNivel(nivel + 1);
    return { nivel, xpAtual, xpProximo, xpTotal };
}

function barraProgresso(atual, total, tamanho = 12) {
    if (!total || total <= 0) return `\`${"█".repeat(tamanho)}\` **100%**`;
    const preenchido = Math.min(tamanho, Math.round((atual / total) * tamanho));
    const vazio = tamanho - preenchido;
    const barra = "█".repeat(preenchido) + "░".repeat(vazio);
    const pct = Math.floor((atual / total) * 100);
    return `\`${barra}\` **${pct}%**`;
}

function getUser(guildId, userId) {
    return xpDb.get(`${guildId}.users.${userId}`) || {
        xp: 0,
        nivel: 0,
        mensagens: 0,
        streak: 0,
        ultimoAtivo: null,
        ultimaMensagem: null,
        xpVoz: 0
    };
}

function setUser(guildId, userId, data) {
    xpDb.set(`${guildId}.users.${userId}`, data);
}

function getConfig(guildId) {
    return xpConfig.get(`${guildId}`) || {
        ativo: true,
        multiplicador: 1.0,
        cargosNivel: [],
        removerCargosAntigos: true,
        canaisPermitidos: [],
        canaisBlacklist: [],
        usersBlacklist: [],
        levelUpCanal: null,
        levelUpConfig: {
            tipo: "embed",
            cor: "#00FFFF",
            titulo: "🎉 Level Up!",
            descricao: "{user} subiu para o **Nível {level}**! 🚀",
            footer: "Sistema de XP",
            thumbnail: true,
            timestamp: true
        },
        eventos: [],
        voz: { ativo: true, multiplicador: 1.0 }
    };
}

function setConfig(guildId, data) {
    xpConfig.set(`${guildId}`, data);
}

function isSpam(userId, message) {
    const content = message.content.trim();
    if (content.length < MIN_MSG_LENGTH) return true;
    const somenteEmoji = /^[\u{1F300}-\u{1FFFF}\s]+$/u.test(content);
    if (somenteEmoji) return true;

    const agora = Date.now();
    const ultimoCooldown = cooldownCache.get(userId);
    if (ultimoCooldown && agora - ultimoCooldown < COOLDOWN_MSG) return true;
    const ultima = lastMsgCache.get(userId);
    if (ultima && ultima === content) return true;
    const tsKey = `${userId}_ts`;
    const ultimoTs = cooldownCache.get(tsKey);
    if (ultimoTs && agora - ultimoTs < 2000) return true;
    cooldownCache.set(tsKey, agora);
    lastMsgCache.set(userId, content);
    cooldownCache.set(userId, agora);
    return false;
}

function getMultiplicadorTotal(guildId, member) {
    const config = getConfig(guildId);
    let multi = config.multiplicador || 1.0;
    const agora = Date.now();
    if (config.eventos && config.eventos.length > 0) {
        for (const evento of config.eventos) {
            if (evento.ativo && agora >= evento.inicio && agora <= evento.fim) {
                multi *= evento.multiplicador;
            }
        }
    }
    if (config.cargosMultiplicador) {
        for (const cm of config.cargosMultiplicador) {
            if (member.roles.cache.has(cm.cargoId)) {
                multi *= cm.multiplicador;
            }
        }
    }
    const user = getUser(guildId, member.id);
    if (user.streak >= 5) {
        multi *= 1 + Math.floor(user.streak / 5) * 0.1;
    }
    return Math.min(multi, 10);
}

function atualizarStreak(user) {
    const agora = new Date();
    const hoje = agora.toDateString();

    if (!user.ultimoAtivo) {
        user.streak = 1;
        user.ultimoAtivo = hoje;
        return user;
    }

    const ultimoDia = new Date(user.ultimoAtivo).toDateString();
    if (hoje === ultimoDia) return user;

    const agoraDay = new Date(hoje);
    const ultimoDay = new Date(ultimoDia);
    const diffDias = Math.round((agoraDay - ultimoDay) / (1000 * 60 * 60 * 24));

    if (diffDias === 1) {
        user.streak = (user.streak || 0) + 1;
    } else {
        user.streak = 1;
    }

    user.ultimoAtivo = hoje;
    return user;
}

async function atualizarCargos(guild, member, nivel, config) {
    if (!config.cargosNivel || config.cargosNivel.length === 0) return;

    const cargosElegiveis = config.cargosNivel
        .filter(cn => cn.nivel <= nivel)
        .sort((a, b) => b.nivel - a.nivel);

    const cargoAtual = cargosElegiveis[0];
    if (!cargoAtual) return;

    const cargoRole = guild.roles.cache.get(cargoAtual.cargoId);
    if (!cargoRole) return;

    if (!member.roles.cache.has(cargoAtual.cargoId)) {
        await member.roles.add(cargoAtual.cargoId).catch(() => {});
    }

    if (config.removerCargosAntigos) {
        for (const cn of config.cargosNivel) {
            if (cn.cargoId !== cargoAtual.cargoId && cn.nivel < nivel) {
                if (member.roles.cache.has(cn.cargoId)) {
                    await member.roles.remove(cn.cargoId).catch(() => {});
                }
            }
        }
    }
}

function resolverVariaveis(texto, user, nivel, xp) {
    return texto
        .replace(/{user}/g, `<@${user.id}>`)
        .replace(/{username}/g, user.username)
        .replace(/{level}/g, nivel)
        .replace(/{xp}/g, xp);
}

async function anunciarLevelUp(guild, member, nivel, xpTotal, config) {
    const cfg = config.levelUpConfig;
    if (!cfg) return;

    let canal = null;
    if (config.levelUpCanal) {
        canal = guild.channels.cache.get(config.levelUpCanal);
    }
    if (!canal) return;

    if (cfg.tipo === "texto") {
        const msg = resolverVariaveis(cfg.texto || "🎉 {user} chegou ao **nível {level}**!", member.user, nivel, xpTotal);
        await canal.send({ content: msg }).catch(() => {});
        return;
    }

    const avatarURL = member.user.displayAvatarURL({ size: 256 });

    const embed = new EmbedBuilder()
        .setColor(cfg.cor || "#00FFFF")
        .setTitle(resolverVariaveis(cfg.titulo || "🎉 Level Up!", member.user, nivel, xpTotal))
        .setDescription(resolverVariaveis(cfg.descricao || "{user} subiu para o **Nível {level}**! 🚀", member.user, nivel, xpTotal));

    if (cfg.thumbnail !== false) embed.setThumbnail(avatarURL);
    if (cfg.imagem) embed.setImage(cfg.imagem);
    if (cfg.footer) {
        embed.setFooter({
            text: resolverVariaveis(cfg.footer, member.user, nivel, xpTotal),
            iconURL: cfg.footerIcon || guild.iconURL()
        });
    }
    if (cfg.author) {
        embed.setAuthor({
            name: resolverVariaveis(cfg.author, member.user, nivel, xpTotal),
            iconURL: cfg.authorIcon || avatarURL
        });
    }
    if (cfg.timestamp !== false) embed.setTimestamp();

    await canal.send({
        content: cfg.conteudo ? resolverVariaveis(cfg.conteudo, member.user, nivel, xpTotal) : null,
        embeds: [embed]
    }).catch(() => {});
}

async function adicionarXP(guild, member, xpGanho, tipo = "mensagem") {
    const guildId = guild.id;
    const userId = member.id;
    const config = getConfig(guildId);

    if (!config.ativo) return null;
    if (config.usersBlacklist && config.usersBlacklist.includes(userId)) return null;

    let user = getUser(guildId, userId);
    user = atualizarStreak(user);

    const nivelAntes = calcularNivel(user.xp);
    user.xp += xpGanho;
    if (tipo === "mensagem") user.mensagens = (user.mensagens || 0) + 1;
    if (tipo === "voz") user.xpVoz = (user.xpVoz || 0) + xpGanho;

    const novoNivel = calcularNivel(user.xp);
    user.nivel = novoNivel;

    setUser(guildId, userId, user);

    if (novoNivel > nivelAntes) {
        for (let lvl = nivelAntes + 1; lvl <= novoNivel; lvl++) {
            await atualizarCargos(guild, member, lvl, config);
            await anunciarLevelUp(guild, member, lvl, user.xp, config);
        }
        return { levelUp: true, nivelAntigo: nivelAntes, novoNivel };
    }

    return { levelUp: false, xpAtual: user.xp };
}

function iniciarTrackingVoz(guildId, userId) {
    const key = `${guildId}_${userId}`;
    if (voiceTracking.has(key)) return;
    voiceTracking.set(key, { inicio: Date.now(), ultimoXP: Date.now() });
}

function pararTrackingVoz(guildId, userId) {
    const key = `${guildId}_${userId}`;
    voiceTracking.delete(key);
}

function getVoiceTracking(guildId, userId) {
    return voiceTracking.get(`${guildId}_${userId}`);
}

function setVoiceUltimoXP(guildId, userId) {
    const key = `${guildId}_${userId}`;
    const data = voiceTracking.get(key);
    if (data) {
        data.ultimoXP = Date.now();
        voiceTracking.set(key, data);
    }
}

function getLeaderboard(guildId, pagina = 1, porPagina = 10) {
    const dados = xpDb.get(`${guildId}.users`) || {};
    const lista = Object.entries(dados)
        .map(([userId, data]) => ({ userId, ...data }))
        .sort((a, b) => b.xp - a.xp);

    const total = lista.length;
    const totalPaginas = Math.ceil(total / porPagina);
    const inicio = (pagina - 1) * porPagina;
    const items = lista.slice(inicio, inicio + porPagina);

    return { items, total, pagina, totalPaginas };
}

function getRankUsuario(guildId, userId) {
    const dados = xpDb.get(`${guildId}.users`) || {};
    const lista = Object.entries(dados)
        .map(([uid, data]) => ({ userId: uid, ...data }))
        .sort((a, b) => b.xp - a.xp);
    return lista.findIndex(u => u.userId === userId) + 1;
}

module.exports = {
    xpParaNivel,
    xpAcumuladoParaNivel,
    calcularNivel,
    progressoNivel,
    barraProgresso,
    getUser,
    setUser,
    getConfig,
    setConfig,
    isSpam,
    getMultiplicadorTotal,
    adicionarXP,
    atualizarCargos,
    anunciarLevelUp,
    iniciarTrackingVoz,
    pararTrackingVoz,
    getVoiceTracking,
    setVoiceUltimoXP,
    VOICE_XP_INTERVAL,
    VOICE_XP_AMOUNT,
    XP_MIN_MSG,
    XP_MAX_MSG,
    getLeaderboard,
    getRankUsuario,
    xpDb,
    xpConfig,
};
