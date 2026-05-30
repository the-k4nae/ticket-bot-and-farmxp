const { ActivityType, ChannelType } = require("discord.js");
const axios = require("axios");
const { info, warn, debug } = require("../../utils/logger");
const {
    getConfig,
    adicionarXP,
    getMultiplicadorTotal,
    iniciarTrackingVoz,
    getVoiceTracking,
    setVoiceUltimoXP,
    VOICE_XP_INTERVAL,
    VOICE_XP_AMOUNT
} = require("../../Functions/xpSystem");

// Cache de canais de voz ativos para otimizacao
const activeVoiceChannels = new Map();

module.exports = {
    name: "ready",
    once: true,
    run: async (client) => {
        info("Ready", `Bot online: ${client.user.username}`);
        info("Ready", `Servidores: ${client.guilds.cache.size} | Usuarios: ${client.users.cache.size}`);

        // Sistema de XP de voz otimizado
        // Ao inves de iterar TODOS os canais, usa cache de canais ativos
        setInterval(async () => {
            try {
                // Itera apenas canais com usuarios ativos
                for (const [channelId, channelData] of activeVoiceChannels) {
                    const canal = client.channels.cache.get(channelId);
                    if (!canal) {
                        activeVoiceChannels.delete(channelId);
                        continue;
                    }

                    const cfg = getConfig(canal.guild.id);
                    if (!cfg.ativo || !cfg.voz?.ativo) continue;

                    // Verifica se ainda tem usuarios no canal
                    if (canal.members.size === 0) {
                        activeVoiceChannels.delete(channelId);
                        continue;
                    }

                    for (const [uid, mem] of canal.members) {
                        if (mem.user.bot) continue;
                        if (cfg.usersBlacklist?.includes(uid)) continue;
                        
                        const voiceState = mem.voice;
                        if (voiceState.selfDeaf || voiceState.selfMute) continue;

                        const tracking = getVoiceTracking(canal.guild.id, uid);
                        if (!tracking) {
                            iniciarTrackingVoz(canal.guild.id, uid);
                            continue;
                        }

                        const agora = Date.now();
                        const tempoDesdeUltimoXP = agora - tracking.ultimoXP;

                        if (tempoDesdeUltimoXP >= VOICE_XP_INTERVAL * 1000) {
                            const multi = getMultiplicadorTotal(canal.guild.id, mem) * (cfg.voz?.multiplicador || 1.0);
                            const xpVoz = Math.floor(VOICE_XP_AMOUNT * multi);
                            await adicionarXP(canal.guild, mem, xpVoz, "voz");
                            setVoiceUltimoXP(canal.guild.id, uid);
                        }
                    }
                }
            } catch (err) {
                warn("VoiceXP", `Erro no loop de XP de voz: ${err.message}`);
            }
        }, 30000);

        // Popula cache inicial de canais de voz ativos
        for (const [, guild] of client.guilds.cache) {
            for (const [channelId, canal] of guild.channels.cache) {
                if (canal.type === ChannelType.GuildVoice || canal.type === ChannelType.GuildStageVoice) {
                    if (canal.members && canal.members.size > 0) {
                        activeVoiceChannels.set(channelId, { guildId: guild.id });
                    }
                }
            }
        }

        debug("Ready", `Canais de voz ativos iniciais: ${activeVoiceChannels.size}`);

        // Atualiza descricao do bot apenas uma vez na inicializacao
        // e depois a cada 6 horas (ao inves de 5 minutos)
        const mudardesc = () => {
            const token = process.env.DISCORD_TOKEN || require("../../config.json").token;
            const description = `Bot de suporte e tickets.`;
            
            axios.patch(`https://discord.com/api/v10/applications/${client.user.id}`, {
                description: description
            }, {
                headers: {
                    "Authorization": `Bot ${token}`,
                    "Content-Type": "application/json",
                }
            }).catch((err) => {
                warn("Ready", `Erro ao atualizar descricao: ${err.message}`);
            });
        };

        // Activities customizaveis
        const customActivities = [
            { name: "Syntax", type: ActivityType.Playing },
            { name: `${client.guilds.cache.size} servidores`, type: ActivityType.Watching },
            { name: "/help para ajuda", type: ActivityType.Listening }
        ];
        
        let activityIndex = 0;
        const updateActivity = () => {
            const activity = customActivities[activityIndex];
            client.user.setPresence({
                activities: [activity],
                status: "online",
            });
            activityIndex = (activityIndex + 1) % customActivities.length;
        };

        updateActivity();
        setInterval(updateActivity, 60000);

        // Atualiza descricao na inicializacao e a cada 6 horas
        mudardesc();
        setInterval(mudardesc, 6 * 60 * 60 * 1000);
    }
};

// Exporta funcao para adicionar canal de voz ao cache (usada por voiceStateUpdate)
module.exports.addActiveVoiceChannel = (channelId, guildId) => {
    activeVoiceChannels.set(channelId, { guildId });
};

module.exports.removeActiveVoiceChannel = (channelId) => {
    activeVoiceChannels.delete(channelId);
};                     
