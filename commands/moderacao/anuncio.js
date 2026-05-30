const {
    ApplicationCommandType,
    ApplicationCommandOptionType,
    EmbedBuilder,
    PermissionFlagsBits
} = require("discord.js");

module.exports = {
    name: "anuncio",
    description: "[ 📢 Moderação ] Envie um anúncio em texto ou embed personalizado!",
    type: ApplicationCommandType.ChatInput,
    defaultMemberPermissions: PermissionFlagsBits.ManageMessages,
    options: [
        {
            name: "texto",
            description: "Anúncio simples em texto",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                { name: "mensagem", description: "Conteúdo do anúncio", type: ApplicationCommandOptionType.String, required: true },
                { name: "canal", description: "Canal de destino", type: ApplicationCommandOptionType.Channel, required: false },
                { name: "mencionar", description: "Mencionar @everyone?", type: ApplicationCommandOptionType.Boolean, required: false }
            ]
        },
        {
            name: "embed",
            description: "Anúncio em embed personalizado",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                { name: "descricao", description: "Descrição do embed", type: ApplicationCommandOptionType.String, required: true },
                { name: "canal", description: "Canal de destino", type: ApplicationCommandOptionType.Channel, required: false },
                { name: "titulo", description: "Título", type: ApplicationCommandOptionType.String, required: false },
                { name: "cor", description: "Cor HEX (ex: #FF0000)", type: ApplicationCommandOptionType.String, required: false },
                { name: "author_nome", description: "Nome do autor", type: ApplicationCommandOptionType.String, required: false },
                { name: "author_icone", description: "URL do ícone do autor", type: ApplicationCommandOptionType.String, required: false },
                { name: "thumbnail", description: "URL da thumbnail", type: ApplicationCommandOptionType.String, required: false },
                { name: "imagem", description: "URL da imagem principal", type: ApplicationCommandOptionType.String, required: false },
                { name: "footer", description: "Rodapé", type: ApplicationCommandOptionType.String, required: false },
                { name: "footer_icone", description: "URL do ícone do rodapé", type: ApplicationCommandOptionType.String, required: false },
                { name: "timestamp", description: "Mostrar data/hora?", type: ApplicationCommandOptionType.Boolean, required: false },
                { name: "mencionar", description: "Mencionar @everyone?", type: ApplicationCommandOptionType.Boolean, required: false },
                { name: "conteudo", description: "Texto fora do embed", type: ApplicationCommandOptionType.String, required: false }
            ]
        }
    ],
    run: async (client, interaction) => {
        const sub = interaction.options.getSubcommand();
        const canal = interaction.options.getChannel("canal") || interaction.channel;
        const mencionar = interaction.options.getBoolean("mencionar") || false;

        const botMember = interaction.guild.members.me;
        if (!botMember || !canal.permissionsFor(botMember).has("SendMessages")) {
            return interaction.reply({ content: `❌ Sem permissão para enviar em ${canal}.`, flags: 64 });
        }

        if (sub === "texto") {
            const mensagem = interaction.options.getString("mensagem");
            const conteudo = mencionar ? `@everyone\n${mensagem}` : mensagem;
            await canal.send({ content: conteudo, allowedMentions: { parse: mencionar ? ["everyone"] : [] } });
            return interaction.reply({ content: `✅ Anúncio enviado em ${canal}!`, flags: 64 });
        }

        if (sub === "embed") {
            const opts = interaction.options;
            const embed = new EmbedBuilder();

            const resolver = (txt) => txt
                .replace(/{user}/g, `<@${interaction.user.id}>`)
                .replace(/{username}/g, interaction.user.username)
                .replace(/{server}/g, interaction.guild.name);

            embed.setDescription(resolver(opts.getString("descricao")));
            if (opts.getString("titulo")) embed.setTitle(resolver(opts.getString("titulo")));

            try { embed.setColor(opts.getString("cor") || "#00FFFF"); } catch { embed.setColor("#00FFFF"); }

            if (opts.getString("author_nome")) {
                embed.setAuthor({ name: resolver(opts.getString("author_nome")), iconURL: opts.getString("author_icone") || undefined });
            } else {
                embed.setAuthor({ name: `📢 Anúncio de ${interaction.guild.name}`, iconURL: interaction.guild.iconURL() });
            }

            if (opts.getString("thumbnail")) try { embed.setThumbnail(opts.getString("thumbnail")); } catch {}
            if (opts.getString("imagem")) try { embed.setImage(opts.getString("imagem")); } catch {}

            if (opts.getString("footer")) {
                embed.setFooter({ text: resolver(opts.getString("footer")), iconURL: opts.getString("footer_icone") || interaction.guild.iconURL() });
            } else {
                embed.setFooter({ text: `Anunciado por ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() });
            }

            if (opts.getBoolean("timestamp") !== false) embed.setTimestamp();

            let conteudo = "";
            if (mencionar) conteudo += "@everyone ";
            if (opts.getString("conteudo")) conteudo += resolver(opts.getString("conteudo"));

            await canal.send({
                content: conteudo.trim() || null,
                embeds: [embed],
                allowedMentions: { parse: mencionar ? ["everyone"] : [] }
            });
            return interaction.reply({ content: `✅ Embed enviado em ${canal}!`, flags: 64 });
        }
    }
};
