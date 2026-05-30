const {
    getConfig,
    iniciarTrackingVoz,
    pararTrackingVoz,
} = require("../../Functions/xpSystem");

// Importa funcoes do cache de canais ativos do ready.js
let addActiveVoiceChannel, removeActiveVoiceChannel;
try {
    const readyModule = require("./ready");
    addActiveVoiceChannel = readyModule.addActiveVoiceChannel;
    removeActiveVoiceChannel = readyModule.removeActiveVoiceChannel;
} catch {
    // Fallback se o modulo nao estiver disponivel
    addActiveVoiceChannel = () => {};
    removeActiveVoiceChannel = () => {};
}

module.exports = {
    name: "voiceStateUpdate",
    run: async (oldState, newState, client) => {
        const member = newState.member || oldState.member;
        if (!member || member.user.bot) return;

        const guild = newState.guild || oldState.guild;
        const guildId = guild.id;
        const userId = member.id;
        const config = getConfig(guildId);

        if (!config.ativo || !config.voz?.ativo) return;
        if (config.usersBlacklist?.includes(userId)) return;

        const entrouEmVoz = !oldState.channelId && newState.channelId;
        const saiuDeVoz = oldState.channelId && !newState.channelId;
        const mudouDeCanal = oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId;

        if (entrouEmVoz) {
            iniciarTrackingVoz(guildId, userId);
            // Adiciona canal ao cache de canais ativos para otimizacao
            addActiveVoiceChannel(newState.channelId, guildId);
        }
        
        if (mudouDeCanal) {
            pararTrackingVoz(guildId, userId);
            iniciarTrackingVoz(guildId, userId);
            
            // Atualiza cache de canais
            addActiveVoiceChannel(newState.channelId, guildId);
            
            // Remove canal antigo se estiver vazio
            const oldChannel = oldState.channel;
            if (oldChannel && oldChannel.members.size === 0) {
                removeActiveVoiceChannel(oldState.channelId);
            }
        }
        
        if (saiuDeVoz) {
            pararTrackingVoz(guildId, userId);
            
            // Remove canal do cache se estiver vazio
            const oldChannel = oldState.channel;
            if (oldChannel && oldChannel.members.size === 0) {
                removeActiveVoiceChannel(oldState.channelId);
            }
        }
    }
};
