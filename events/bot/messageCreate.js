const Groq = require("groq-sdk");
const {
    isSpam,
    getMultiplicadorTotal,
    adicionarXP,
    getConfig,
    XP_MIN_MSG,
    XP_MAX_MSG
} = require("../../Functions/xpSystem");
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder } = require("discord.js");
const { general, tickets } = require("../../DataBaseJson");
const { isStaff } = require("../../utils/permissions");
const { warn, error: logError, debug } = require("../../utils/logger");

// Cache de instancias Groq por guild para evitar recriacao
const groqInstances = new Map();

/**
 * Obtem ou cria instancia Groq com validacao de API key
 * @returns {Groq|null}
 */
function getGroqInstance() {
    const apiKey = process.env.GROQ_API_KEY || general.get("groq_key");
    
    if (!apiKey || apiKey.trim() === "") {
        return null;
    }
    
    // Reutiliza instancia se a key nao mudou
    const cached = groqInstances.get("default");
    if (cached && cached.key === apiKey) {
        return cached.instance;
    }
    
    try {
        const instance = new Groq({ apiKey });
        groqInstances.set("default", { key: apiKey, instance });
        return instance;
    } catch (err) {
        logError("Groq", `Erro ao criar instancia: ${err.message}`);
        return null;
    }
}

module.exports = {
    name: "messageCreate",
    run: async (message, client) => {
        if (!message || !message.guild || !client) return;
        if (message.author.bot) return;
        if (!message.member) return;

        // Verificacao de convites
        const blockinvite = general.get(`blockinvite_${message.guild.id}`);
        if (blockinvite === true) {
            const blacklistInvite = ["discord.gg", "discord.com/invite", "top.gg"];
            if (blacklistInvite.some(b => message.content.toLowerCase().includes(b))) {
                message.delete().catch(() => {});
                const aviso = await message.channel.send(`**Convite Bloqueado**\n${message.author}, convites nao sao permitidos neste servidor.`);
                setTimeout(() => aviso.delete().catch(() => {}), 5000);
                return;
            }
        }

        // Verificacao de links
        const blocklink = general.get(`blocklink_${message.guild.id}`);
        if (blocklink === true) {
            const blacklistLink = [".com", "https:", "http:", ".io", ".it", "www.", ".xyz", ".net", ".org"];
            if (blacklistLink.some(b => message.content.toLowerCase().includes(b))) {
                message.delete().catch(() => {});
                const aviso = await message.channel.send(`**Link Bloqueado**\n${message.author}, links nao sao permitidos neste servidor.`);
                setTimeout(() => aviso.delete().catch(() => {}), 5000);
                return;
            }
        }

        // Sistema de XP
        const config = getConfig(message.guild.id);

        if (config.ativo) {
            const userId = message.author.id;
            const guildId = message.guild.id;

            const naBlacklistCanal = config.canaisBlacklist?.includes(message.channel.id);
            const canalNaoPermitido = config.canaisPermitidos?.length > 0 && !config.canaisPermitidos.includes(message.channel.id);
            const userBloqueado = config.usersBlacklist?.includes(userId);

            if (!naBlacklistCanal && !canalNaoPermitido && !userBloqueado) {
                if (!isSpam(userId, message)) {
                    const multiplicador = getMultiplicadorTotal(guildId, message.member);
                    const xpBase = Math.floor(Math.random() * (XP_MAX_MSG - XP_MIN_MSG + 1)) + XP_MIN_MSG;
                    const xpFinal = Math.floor(xpBase * multiplicador);
                    await adicionarXP(message.guild, message.member, xpFinal, "mensagem");
                }
            }
        }

        // Sistema de tickets com IA
        const ticketInfo = tickets.get(`${message.channel.id}`);
        if (!ticketInfo) return;

        const ticketAssumido = tickets.get(`${message.channel.id}.assumido`);
        const statusIA = general.get("ticket.statusgermine");
        if (!statusIA) return;

        // Usa funcao centralizada de verificacao de staff
        const ehStaff = isStaff(message.member);

        if (!ticketAssumido && ehStaff) {
            tickets.set(`${message.channel.id}.assumido`, true);
            const embedDesligar = new EmbedBuilder()
                .setAuthor({ name: `${message.guild.name} - Staff Assumiu` })
                .setDescription(`Um membro da equipe assumiu o controle! ${message.author} esta no controle a partir de agora.`)
                .setColor("#00FF00")
                .setFooter({ text: `${message.guild.name}`, iconURL: message.guild.iconURL() })
                .setTimestamp();
            await message.channel.send({
                embeds: [embedDesligar],
                components: [new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId(`msgSystem`).setLabel(`Mensagem do Sistema`).setStyle(2).setDisabled(true)
                )]
            });
            return;
        }

        if (ticketAssumido) return;

        // Resposta de IA para o dono do ticket
        if (message.author.id === ticketInfo.dono) {
            const groq = getGroqInstance();
            
            if (!groq) {
                warn("IA Ticket", "API key do Groq nao configurada");
                await message.reply({ 
                    content: "**Sistema de IA Indisponivel**\nA chave de API da IA nao esta configurada. Um membro da equipe ira atende-lo em breve." 
                });
                return;
            }

            const mensagemPrompt = general.get("ticket.germine.prompt") || 
                `Voce e um assistente de suporte amigavel e profissional. Responda sempre em portugues de forma clara e objetiva. Se nao souber a resposta, sugira que o usuario aguarde um membro da equipe.`;
            
            const historicoChat = tickets.get(`${message.channel.id}.chat`) || [];
            const historicoCortado = historicoChat.slice(-20);
            const mensagens = [
                { role: "system", content: mensagemPrompt },
                ...historicoCortado,
                { role: "user", content: message.content }
            ];

            historicoCortado.push({ role: "user", content: message.content });
            tickets.set(`${message.channel.id}.chat`, historicoCortado);

            await message.channel.sendTyping();

            try {
                const respostaIA = await groq.chat.completions.create({
                    messages: mensagens,
                    model: "llama-3.3-70b-versatile",
                    temperature: 0.7,
                    max_tokens: 1024,
                });
                
                const mensagemIA = respostaIA.choices[0]?.message?.content;
                
                if (!mensagemIA) {
                    throw new Error("Resposta vazia da IA");
                }
                
                await message.reply({ content: mensagemIA });
                historicoCortado.push({ role: "assistant", content: mensagemIA });
                tickets.set(`${message.channel.id}.chat`, historicoCortado);
                
            } catch (err) {
                logError("IA Ticket", `Erro: ${err?.message || err}`);
                
                // Mensagens de erro mais especificas
                let errorMessage = "**Erro ao Processar**\nOcorreu um erro ao processar sua mensagem.";
                
                if (err.status === 429) {
                    errorMessage = "**Limite Atingido**\nO sistema de IA esta temporariamente sobrecarregado. Tente novamente em alguns segundos ou aguarde um membro da equipe.";
                } else if (err.status === 401 || err.status === 403) {
                    errorMessage = "**Configuracao Invalida**\nA chave de API da IA esta invalida. Um membro da equipe foi notificado.";
                } else if (err.code === "ECONNREFUSED" || err.code === "ETIMEDOUT") {
                    errorMessage = "**Servico Indisponivel**\nNao foi possivel conectar ao servico de IA. Tente novamente mais tarde.";
                }
                
                await message.reply({ content: errorMessage });
            }
        }
    }
};
