const {
    ModalBuilder,
    TextInputBuilder,
    ActionRowBuilder,
    TextInputStyle,
    ChannelSelectMenuBuilder,
    RoleSelectMenuBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    EmbedBuilder,
    ChannelType
} = require("discord.js");

const { general } = require("../../DataBaseJson");
const { getConfig, setConfig } = require("../../Functions/xpSystem");
const {
    painelConfigurar,
    painelGeral,
    painelProtecao,
    painelXP,
    painelCargosNivel,
    painelAnuncio,
} = require("../../Functions/configurar");

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {
        const { customId } = interaction;
        if (!customId) return;

        if (customId === "cfg_voltar")    return painelConfigurar(interaction, client);
        if (customId === "cfg_geral")     return painelGeral(interaction, client);
        if (customId === "cfg_protecao")  return painelProtecao(interaction, client);
        if (customId === "cfg_xp")        return painelXP(interaction, client);
        if (customId === "cfg_anuncio")   return painelAnuncio(interaction, client);

        if (interaction.isStringSelectMenu() && customId === "cfg_geral_select") {
            const valor = interaction.values[0];

            if (valor === "cfg_set_logs") {
                const sel = new ChannelSelectMenuBuilder()
                    .setCustomId("cfg_canal_logs")
                    .setPlaceholder("Selecione o canal de logs")
                    .addChannelTypes(ChannelType.GuildText)
                    .setMinValues(1).setMaxValues(1);

                const row  = new ActionRowBuilder().addComponents(sel);
                const row2 = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId("cfg_remove_logs").setLabel("Remover logs").setEmoji("🗑️").setStyle(4),
                    new ButtonBuilder().setCustomId("cfg_geral").setEmoji("1246953097033416805").setStyle(2),
                );
                return interaction.update({ content: "📋 Selecione o canal de logs do servidor:", embeds: [], components: [row, row2] });
            }

            if (valor === "cfg_set_welcome") {
                const sel = new ChannelSelectMenuBuilder()
                    .setCustomId("cfg_canal_welcome")
                    .setPlaceholder("Selecione o canal de boas-vindas")
                    .addChannelTypes(ChannelType.GuildText)
                    .setMinValues(1).setMaxValues(1);

                const row  = new ActionRowBuilder().addComponents(sel);
                const row2 = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId("cfg_remove_welcome").setLabel("Remover boas-vindas").setEmoji("🗑️").setStyle(4),
                    new ButtonBuilder().setCustomId("cfg_geral").setEmoji("1246953097033416805").setStyle(2),
                );
                return interaction.update({ content: "👋 Selecione o canal de boas-vindas:", embeds: [], components: [row, row2] });
            }

            if (valor === "cfg_set_sugestoes") {
                const sel = new ChannelSelectMenuBuilder()
                    .setCustomId("cfg_canal_sugestoes")
                    .setPlaceholder("Selecione o canal de sugestões")
                    .addChannelTypes(ChannelType.GuildText)
                    .setMinValues(1).setMaxValues(1);

                const row  = new ActionRowBuilder().addComponents(sel);
                const row2 = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId("cfg_remove_sugestoes").setLabel("Remover sugestões").setEmoji("🗑️").setStyle(4),
                    new ButtonBuilder().setCustomId("cfg_geral").setEmoji("1246953097033416805").setStyle(2),
                );
                return interaction.update({ content: "💡 Selecione o canal de sugestões:", embeds: [], components: [row, row2] });
            }

            if (valor === "cfg_set_autorole") {
                const sel = new RoleSelectMenuBuilder()
                    .setCustomId("cfg_role_autorole")
                    .setPlaceholder("Selecione o cargo de autorole")
                    .setMinValues(1).setMaxValues(1);

                const row  = new ActionRowBuilder().addComponents(sel);
                const row2 = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId("cfg_remove_autorole").setLabel("Remover autorole").setEmoji("🗑️").setStyle(4),
                    new ButtonBuilder().setCustomId("cfg_geral").setEmoji("1246953097033416805").setStyle(2),
                );
                return interaction.update({ content: "🎭 Selecione o cargo que novos membros receberão automaticamente:", embeds: [], components: [row, row2] });
            }

            if (valor === "cfg_set_welcome_img") {
                const modal = new ModalBuilder().setCustomId("cfg_modal_welcome_img").setTitle("Imagem de Boas-vindas");
                const input = new TextInputBuilder()
                    .setCustomId("url_imagem")
                    .setLabel("URL da imagem de fundo")
                    .setPlaceholder("https://... (ou 'remover' para apagar)")
                    .setValue(general.get(`welcome.imagem_${interaction.guild.id}`) || "")
                    .setStyle(TextInputStyle.Short)
                    .setRequired(false);
                modal.addComponents(new ActionRowBuilder().addComponents(input));
                return interaction.showModal(modal);
            }
        }


        if (interaction.isChannelSelectMenu() && customId === "cfg_canal_logs") {
            general.set(`logs.canal_${interaction.guild.id}`, interaction.values[0]);
            return painelGeral(interaction, client);
        }

        if (interaction.isChannelSelectMenu() && customId === "cfg_canal_welcome") {
            general.set(`welcome.canal_${interaction.guild.id}`, interaction.values[0]);
            return painelGeral(interaction, client);
        }

        if (interaction.isChannelSelectMenu() && customId === "cfg_canal_sugestoes") {
            general.set("ticket.definicoes.sugestoes", interaction.values[0]);
            return painelGeral(interaction, client);
        }

        if (interaction.isRoleSelectMenu() && customId === "cfg_role_autorole") {
            general.set(`autorole_${interaction.guild.id}`, interaction.values[0]);
            return painelGeral(interaction, client);
        }


        if (customId === "cfg_remove_logs") {
            general.delete(`logs.canal_${interaction.guild.id}`);
            return painelGeral(interaction, client);
        }
        if (customId === "cfg_remove_welcome") {
            general.delete(`welcome.canal_${interaction.guild.id}`);
            general.delete(`welcome.imagem_${interaction.guild.id}`);
            return painelGeral(interaction, client);
        }
        if (customId === "cfg_remove_sugestoes") {
            general.delete("ticket.definicoes.sugestoes");
            return painelGeral(interaction, client);
        }
        if (customId === "cfg_remove_autorole") {
            general.delete(`autorole_${interaction.guild.id}`);
            return painelGeral(interaction, client);
        }

        if (interaction.isModalSubmit() && customId === "cfg_modal_welcome_img") {
            const url = interaction.fields.getTextInputValue("url_imagem").trim();
            if (!url || url.toLowerCase() === "remover") {
                general.delete(`welcome.imagem_${interaction.guild.id}`);
            } else {
                const valida = /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(url);
                if (!valida) {
                    return interaction.reply({ content: "`❌ URL de imagem inválida. Use uma URL terminada em .jpg, .png, .gif ou .webp`", flags: 64 });
                }
                general.set(`welcome.imagem_${interaction.guild.id}`, url);
            }
            return painelGeral(interaction, client);
        }

        if (customId === "cfg_toggle_blockinvite") {
            const atual = general.get(`blockinvite_${interaction.guild.id}`) || false;
            general.set(`blockinvite_${interaction.guild.id}`, !atual);
            return painelProtecao(interaction, client);
        }

        if (customId === "cfg_toggle_blocklink") {
            const atual = general.get(`blocklink_${interaction.guild.id}`) || false;
            general.set(`blocklink_${interaction.guild.id}`, !atual);
            return painelProtecao(interaction, client);
        }

        if (interaction.isStringSelectMenu() && customId === "cfg_xp_select") {
            const valor = interaction.values[0];
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);

            if (valor === "cfg_xp_status") {
                setConfig(guildId, { ...xp, ativo: !xp.ativo });
                return painelXP(interaction, client);
            }

            if (valor === "cfg_xp_voz") {
                const novoVoz = { ...xp.voz, ativo: !xp.voz?.ativo };
                setConfig(guildId, { ...xp, voz: novoVoz });
                return painelXP(interaction, client);
            }

            if (valor === "cfg_xp_multi") {
                const modal = new ModalBuilder().setCustomId("cfg_modal_xp_multi").setTitle("Multiplicador de XP");
                const input = new TextInputBuilder()
                    .setCustomId("multi_valor")
                    .setLabel("Novo multiplicador (ex: 1.5, 2.0)")
                    .setPlaceholder("Entre 0.1 e 10")
                    .setValue(String(xp.multiplicador))
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true);
                modal.addComponents(new ActionRowBuilder().addComponents(input));
                return interaction.showModal(modal);
            }

            if (valor === "cfg_xp_levelup_canal") {
                const sel = new ChannelSelectMenuBuilder()
                    .setCustomId("cfg_xp_canal_levelup")
                    .setPlaceholder("Selecione o canal de level up")
                    .addChannelTypes(ChannelType.GuildText)
                    .setMinValues(1).setMaxValues(1);

                const row  = new ActionRowBuilder().addComponents(sel);
                const row2 = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId("cfg_xp_remove_levelup").setLabel("Usar mesmo canal").setEmoji("🗑️").setStyle(4),
                    new ButtonBuilder().setCustomId("cfg_xp").setEmoji("1246953097033416805").setStyle(2),
                );
                return interaction.update({ content: "📢 Selecione o canal onde os level ups serão anunciados:", embeds: [], components: [row, row2] });
            }

            if (valor === "cfg_xp_whitelist") {
                const whitelist = xp.canaisPermitidos || [];
                const temCanais = whitelist.length > 0;

                const sel = new ChannelSelectMenuBuilder()
                    .setCustomId("cfg_xp_whitelist_add")
                    .setPlaceholder("Adicionar canal à whitelist")
                    .addChannelTypes(ChannelType.GuildText)
                    .setMinValues(1).setMaxValues(1);

                const row  = new ActionRowBuilder().addComponents(sel);

                const botoesRow = [
                    new ButtonBuilder().setCustomId("cfg_xp_whitelist_clear").setLabel("Limpar whitelist").setEmoji("🗑️").setStyle(4).setDisabled(!temCanais),
                    new ButtonBuilder().setCustomId("cfg_xp").setEmoji("1246953097033416805").setStyle(2),
                ];

                if (temCanais) {
                    botoesRow.unshift(
                        new ButtonBuilder().setCustomId("cfg_xp_whitelist_rem_menu").setLabel("Remover canal").setEmoji("➖").setStyle(2)
                    );
                }

                const row2 = new ActionRowBuilder().addComponents(...botoesRow);
                const listaAtual = temCanais
                    ? `\n\n**Canais na whitelist:** ${whitelist.map(id => `<#${id}>`).join(", ")}`
                    : "";

                return interaction.update({ content: `✅ Gerencie a whitelist de canais de XP.${listaAtual}`, embeds: [], components: [row, row2] });
            }

            if (valor === "cfg_xp_blacklist") {
                const blacklist = xp.canaisBlacklist || [];
                const temCanais = blacklist.length > 0;

                const sel = new ChannelSelectMenuBuilder()
                    .setCustomId("cfg_xp_blacklist_add")
                    .setPlaceholder("Adicionar canal à blacklist")
                    .addChannelTypes(ChannelType.GuildText)
                    .setMinValues(1).setMaxValues(1);

                const row  = new ActionRowBuilder().addComponents(sel);

                const botoesRow = [
                    new ButtonBuilder().setCustomId("cfg_xp_blacklist_clear").setLabel("Limpar blacklist").setEmoji("🗑️").setStyle(4).setDisabled(!temCanais),
                    new ButtonBuilder().setCustomId("cfg_xp").setEmoji("1246953097033416805").setStyle(2),
                ];

                if (temCanais) {
                    botoesRow.unshift(
                        new ButtonBuilder().setCustomId("cfg_xp_blacklist_rem_menu").setLabel("Remover canal").setEmoji("➖").setStyle(2)
                    );
                }

                const row2 = new ActionRowBuilder().addComponents(...botoesRow);
                const listaAtual = temCanais
                    ? `\n\n**Canais na blacklist:** ${blacklist.map(id => `<#${id}>`).join(", ")}`
                    : "";

                return interaction.update({ content: `🚫 Gerencie a blacklist de canais de XP.${listaAtual}`, embeds: [], components: [row, row2] });
            }

            if (valor === "cfg_xp_cargos") {
                return painelCargosNivel(interaction, client);
            }
        }

        if (interaction.isModalSubmit() && customId === "cfg_modal_xp_multi") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            const raw = interaction.fields.getTextInputValue("multi_valor").replace(",", ".");
            const valor = parseFloat(raw);
            if (isNaN(valor) || valor < 0.1 || valor > 10) {
                return interaction.reply({ content: "`❌ Valor inválido. Informe um número entre 0.1 e 10.`", flags: 64 });
            }
            setConfig(guildId, { ...xp, multiplicador: valor });
            return painelXP(interaction, client);
        }

        if (interaction.isChannelSelectMenu() && customId === "cfg_xp_canal_levelup") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            setConfig(guildId, { ...xp, levelUpCanal: interaction.values[0] });
            return painelXP(interaction, client);
        }

        if (customId === "cfg_xp_remove_levelup") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            setConfig(guildId, { ...xp, levelUpCanal: null });
            return painelXP(interaction, client);
        }

        if (interaction.isChannelSelectMenu() && customId === "cfg_xp_whitelist_add") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            const lista = xp.canaisPermitidos || [];
            if (!lista.includes(interaction.values[0])) lista.push(interaction.values[0]);
            setConfig(guildId, { ...xp, canaisPermitidos: lista });
            return painelXP(interaction, client);
        }

        if (customId === "cfg_xp_whitelist_clear") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            setConfig(guildId, { ...xp, canaisPermitidos: [] });
            return painelXP(interaction, client);
        }

        if (customId === "cfg_xp_whitelist_rem_menu") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            const lista = xp.canaisPermitidos || [];
            if (lista.length === 0) return;

            const canal = interaction.guild.channels.cache;
            const opts  = lista.slice(0, 25).map(id => ({
                label: canal.get(id)?.name || `Canal ${id}`,
                description: `ID: ${id}`,
                value: id
            }));

            const sel = new StringSelectMenuBuilder()
                .setCustomId("cfg_xp_whitelist_rem_confirm")
                .setPlaceholder("Selecione o canal para remover da whitelist")
                .addOptions(opts);

            const row  = new ActionRowBuilder().addComponents(sel);
            const row2 = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId("cfg_xp").setEmoji("1246953097033416805").setStyle(2)
            );
            return interaction.update({ content: "Selecione o canal para remover da whitelist:", embeds: [], components: [row, row2] });
        }

        if (interaction.isStringSelectMenu() && customId === "cfg_xp_whitelist_rem_confirm") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            const removido = interaction.values[0];
            setConfig(guildId, { ...xp, canaisPermitidos: (xp.canaisPermitidos || []).filter(id => id !== removido) });
            return painelXP(interaction, client);
        }

        if (interaction.isChannelSelectMenu() && customId === "cfg_xp_blacklist_add") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            const lista = xp.canaisBlacklist || [];
            if (!lista.includes(interaction.values[0])) lista.push(interaction.values[0]);
            setConfig(guildId, { ...xp, canaisBlacklist: lista });
            return painelXP(interaction, client);
        }

        if (customId === "cfg_xp_blacklist_clear") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            setConfig(guildId, { ...xp, canaisBlacklist: [] });
            return painelXP(interaction, client);
        }

        if (customId === "cfg_xp_blacklist_rem_menu") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            const lista = xp.canaisBlacklist || [];
            if (lista.length === 0) return;

            const canal = interaction.guild.channels.cache;
            const opts  = lista.slice(0, 25).map(id => ({
                label: canal.get(id)?.name || `Canal ${id}`,
                description: `ID: ${id}`,
                value: id
            }));

            const sel = new StringSelectMenuBuilder()
                .setCustomId("cfg_xp_blacklist_rem_confirm")
                .setPlaceholder("Selecione o canal para remover da blacklist")
                .addOptions(opts);

            const row  = new ActionRowBuilder().addComponents(sel);
            const row2 = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId("cfg_xp").setEmoji("1246953097033416805").setStyle(2)
            );
            return interaction.update({ content: "Selecione o canal para remover da blacklist:", embeds: [], components: [row, row2] });
        }

        if (interaction.isStringSelectMenu() && customId === "cfg_xp_blacklist_rem_confirm") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            const removido = interaction.values[0];
            setConfig(guildId, { ...xp, canaisBlacklist: (xp.canaisBlacklist || []).filter(id => id !== removido) });
            return painelXP(interaction, client);
        }

        if (customId === "cfg_xp_cargo_add") {
            const modal = new ModalBuilder().setCustomId("cfg_modal_xp_cargo_add").setTitle("Adicionar Cargo por Nível");

            const nivelInput = new TextInputBuilder()
                .setCustomId("nivel")
                .setLabel("Nível necessário")
                .setPlaceholder("Ex: 10")
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            const cargoInput = new TextInputBuilder()
                .setCustomId("cargo_id")
                .setLabel("ID do cargo")
                .setPlaceholder("Cole o ID numérico do cargo")
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            modal.addComponents(
                new ActionRowBuilder().addComponents(nivelInput),
                new ActionRowBuilder().addComponents(cargoInput),
            );
            return interaction.showModal(modal);
        }

        if (interaction.isModalSubmit() && customId === "cfg_modal_xp_cargo_add") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);

            const nivelRaw = interaction.fields.getTextInputValue("nivel");
            const cargoId  = interaction.fields.getTextInputValue("cargo_id").trim();
            const nivel    = parseInt(nivelRaw);

            if (isNaN(nivel) || nivel < 1) {
                return interaction.reply({ content: "`❌ Nível inválido. Informe um número inteiro maior que 0.`", flags: 64 });
            }

            const cargoExiste = interaction.guild.roles.cache.has(cargoId);
            if (!cargoExiste) {
                return interaction.reply({ content: "`❌ Cargo não encontrado. Verifique o ID informado.`", flags: 64 });
            }

            const cargos = (xp.cargosNivel || []).filter(c => c.nivel !== nivel);
            cargos.push({ nivel, cargoId });
            setConfig(guildId, { ...xp, cargosNivel: cargos });
            return painelCargosNivel(interaction, client);
        }

        if (customId === "cfg_xp_cargo_rem") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            const cargos = (xp.cargosNivel || []).sort((a, b) => a.nivel - b.nivel);
            if (cargos.length === 0) return;

            const opts = cargos.slice(0, 25).map(c => ({
                label: `Nível ${c.nivel}`,
                description: `Cargo ID: ${c.cargoId}`,
                value: String(c.nivel)
            }));

            const sel = new StringSelectMenuBuilder()
                .setCustomId("cfg_xp_cargo_rem_confirm")
                .setPlaceholder("Selecione o nível para remover o cargo")
                .addOptions(opts);

            const row  = new ActionRowBuilder().addComponents(sel);
            const row2 = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId("cfg_xp_cargos_voltar").setEmoji("1246953097033416805").setStyle(2)
            );
            return interaction.update({ content: "Selecione o nível cujo cargo deseja remover:", embeds: [], components: [row, row2] });
        }

        if (customId === "cfg_xp_cargos_voltar") {
            return painelCargosNivel(interaction, client);
        }

        if (interaction.isStringSelectMenu() && customId === "cfg_xp_cargo_rem_confirm") {
            const guildId = interaction.guild.id;
            const xp = getConfig(guildId);
            const nivel = parseInt(interaction.values[0]);
            setConfig(guildId, { ...xp, cargosNivel: (xp.cargosNivel || []).filter(c => c.nivel !== nivel) });
            return painelCargosNivel(interaction, client);
        }

        if (customId === "cfg_anuncio_texto") {
            const modal = new ModalBuilder().setCustomId("cfg_modal_anuncio_texto").setTitle("Anúncio em Texto");

            const msgInput = new TextInputBuilder()
                .setCustomId("mensagem")
                .setLabel("Mensagem do anúncio")
                .setPlaceholder("Digite a mensagem aqui...")
                .setStyle(TextInputStyle.Paragraph)
                .setMaxLength(2000)
                .setRequired(true);

            const canalInput = new TextInputBuilder()
                .setCustomId("canal_id")
                .setLabel("ID do canal (deixe vazio para o atual)")
                .setPlaceholder("Ex: 123456789012345678")
                .setStyle(TextInputStyle.Short)
                .setRequired(false);

            const everyoneInput = new TextInputBuilder()
                .setCustomId("mencionar")
                .setLabel("Mencionar @everyone? (sim/não)")
                .setPlaceholder("sim ou não")
                .setValue("não")
                .setStyle(TextInputStyle.Short)
                .setRequired(false);

            modal.addComponents(
                new ActionRowBuilder().addComponents(msgInput),
                new ActionRowBuilder().addComponents(canalInput),
                new ActionRowBuilder().addComponents(everyoneInput),
            );
            return interaction.showModal(modal);
        }

        if (interaction.isModalSubmit() && customId === "cfg_modal_anuncio_texto") {
            const mensagem  = interaction.fields.getTextInputValue("mensagem");
            const canalId   = interaction.fields.getTextInputValue("canal_id").trim();
            const mencionar = interaction.fields.getTextInputValue("mencionar").toLowerCase() === "sim";

            const canal = canalId
                ? interaction.guild.channels.cache.get(canalId)
                : interaction.channel;

            if (!canal) return interaction.reply({ content: "`❌ Canal não encontrado. Verifique o ID informado.`", flags: 64 });

            const botMember = interaction.guild.members.me;
            if (!canal.permissionsFor(botMember).has("SendMessages")) {
                return interaction.reply({ content: `\`❌ Sem permissão para enviar mensagens em <#${canal.id}>.\``, flags: 64 });
            }

            const conteudo = mencionar ? `@everyone\n${mensagem}` : mensagem;
            await canal.send({ content: conteudo, allowedMentions: { parse: mencionar ? ["everyone"] : [] } });

            return interaction.reply({ content: `\`✅ Anúncio enviado em <#${canal.id}>!\``, flags: 64 });
        }

        if (customId === "cfg_anuncio_embed") {
            const modal = new ModalBuilder().setCustomId("cfg_modal_anuncio_embed").setTitle("Anúncio em Embed");

            const descInput = new TextInputBuilder()
                .setCustomId("descricao")
                .setLabel("Descrição (obrigatório)")
                .setPlaceholder("Conteúdo principal do embed")
                .setStyle(TextInputStyle.Paragraph)
                .setMaxLength(2000)
                .setRequired(true);

            const tituloInput = new TextInputBuilder()
                .setCustomId("titulo")
                .setLabel("Título (opcional)")
                .setPlaceholder("Título do embed")
                .setStyle(TextInputStyle.Short)
                .setRequired(false);

            const corInput = new TextInputBuilder()
                .setCustomId("cor")
                .setLabel("Cor HEX e canal ID (separados por | )")
                .setPlaceholder("Ex: #FF0000 | 123456789012345678")
                .setStyle(TextInputStyle.Short)
                .setRequired(false);

            const imgInput = new TextInputBuilder()
                .setCustomId("imagem")
                .setLabel("URL da imagem principal (opcional)")
                .setPlaceholder("https://...")
                .setStyle(TextInputStyle.Short)
                .setRequired(false);

            const everyoneInput = new TextInputBuilder()
                .setCustomId("mencionar")
                .setLabel("Mencionar @everyone? (sim/não)")
                .setValue("não")
                .setStyle(TextInputStyle.Short)
                .setRequired(false);

            modal.addComponents(
                new ActionRowBuilder().addComponents(descInput),
                new ActionRowBuilder().addComponents(tituloInput),
                new ActionRowBuilder().addComponents(corInput),
                new ActionRowBuilder().addComponents(imgInput),
                new ActionRowBuilder().addComponents(everyoneInput),
            );
            return interaction.showModal(modal);
        }

        if (interaction.isModalSubmit() && customId === "cfg_modal_anuncio_embed") {
            const descricao  = interaction.fields.getTextInputValue("descricao");
            const titulo     = interaction.fields.getTextInputValue("titulo").trim() || null;
            const corCanal   = interaction.fields.getTextInputValue("cor").trim();
            const imagem     = interaction.fields.getTextInputValue("imagem").trim() || null;
            const mencionar  = interaction.fields.getTextInputValue("mencionar").toLowerCase() === "sim";

            let cor = "#00FFFF";
            let canalId = null;
            if (corCanal) {
                const partes = corCanal.split("|").map(p => p.trim());
                if (partes[0] && /^#[0-9A-Fa-f]{6}$/.test(partes[0])) cor = partes[0];
                if (partes[1]) canalId = partes[1];
            }

            const canal = canalId
                ? interaction.guild.channels.cache.get(canalId)
                : interaction.channel;

            if (!canal) return interaction.reply({ content: "`❌ Canal não encontrado. Verifique o ID informado.`", flags: 64 });

            const botMember = interaction.guild.members.me;
            if (!canal.permissionsFor(botMember).has("SendMessages")) {
                return interaction.reply({ content: `\`❌ Sem permissão para enviar mensagens em <#${canal.id}>.\``, flags: 64 });
            }

            const embed = new EmbedBuilder()
                .setDescription(descricao)
                .setColor(cor)
                .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
                .setTimestamp();

            if (titulo)  embed.setTitle(titulo);
            if (imagem)  embed.setImage(imagem);

            const conteudo = mencionar ? "@everyone" : "";
            await canal.send({
                content: conteudo || undefined,
                embeds: [embed],
                allowedMentions: { parse: mencionar ? ["everyone"] : [] }
            });

            return interaction.reply({ content: `\`✅ Anúncio embed enviado em <#${canal.id}>!\``, flags: 64 });
        }
    }
};
