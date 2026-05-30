const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ChannelSelectMenuBuilder,
    RoleSelectMenuBuilder,
    ChannelType,
    PermissionFlagsBits
} = require("discord.js");

const { general } = require("../../DataBaseJson");

function checkPerm(interaction) {
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        interaction.reply({ content: "❌ | Você precisa de `Gerenciar Servidor`.", flags: 64 });
        return false;
    }
    return true;
}

function embedBase(interaction, titulo, descricao, cor = "#5865F2") {
    return new EmbedBuilder()
        .setTitle(titulo)
        .setDescription(descricao)
        .setColor(cor)
        .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
        .setTimestamp();
}

function embedWelcome(interaction) {
    const canalId = general.get(`welcome.canal_${interaction.guild.id}`);
    const imagem  = general.get(`welcome.imagem_${interaction.guild.id}`);
    const canal   = canalId ? `<#${canalId}>` : "`Não configurado`";
    const img     = imagem  ? `[Ver imagem](${imagem})` : "`Não definida`";

    return embedBase(interaction,
        "👋 Configurações — Boas-vindas",
        `Configure o canal e a imagem de boas-vindas dos novos membros.\n\n` +
        `📢 **Canal atual:** ${canal}\n` +
        `🖼️ **Imagem atual:** ${img}`
    );
}

function embedLogs(interaction) {
    const canalId = general.get(`logs.canal_${interaction.guild.id}`);
    const canal   = canalId ? `<#${canalId}>` : "`Não configurado`";

    return embedBase(interaction,
        "📋 Configurações — Logs",
        `Defina o canal onde os eventos do servidor serão registrados.\n\n` +
        `📋 **Canal atual:** ${canal}`
    );
}

function embedAutorole(interaction) {
    const roleId = general.get(`autorole_${interaction.guild.id}`);
    const cargo  = roleId ? `<@&${roleId}>` : "`Não configurado`";

    return embedBase(interaction,
        "🎭 Configurações — Autorole",
        `Defina um cargo que novos membros recebem automaticamente.\n\n` +
        `🎭 **Cargo atual:** ${cargo}`
    );
}

function embedModeracao(interaction) {
    const blockInvite = general.get(`blockinvite_${interaction.guild.id}`) || false;
    const blockLink   = general.get(`blocklink_${interaction.guild.id}`)   || false;

    return embedBase(interaction,
        "🔒 Configurações — Moderação",
        `Gerencie as proteções automáticas do servidor.\n\n` +
        `🔗 **Bloquear links:**    ${blockLink   ? "✅ Ativado" : "❌ Desativado"}\n` +
        `📨 **Bloquear convites:** ${blockInvite ? "✅ Ativado" : "❌ Desativado"}`
    );
}

function embedSugestoes(interaction) {
    const canalId = general.get("ticket.definicoes.sugestoes");
    const canal   = canalId ? `<#${canalId}>` : "`Não configurado`";

    return embedBase(interaction,
        "💡 Configurações — Sugestões",
        `Defina o canal onde os membros podem enviar sugestões.\n\n` +
        `💡 **Canal atual:** ${canal}`
    );
}

function rowWelcome() {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("cfg_welcome_canal").setLabel("Definir Canal").setEmoji("📢").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("cfg_welcome_imagem").setLabel("Definir Imagem").setEmoji("🖼️").setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId("cfg_welcome_remover").setLabel("Remover").setEmoji("🗑️").setStyle(ButtonStyle.Danger)
    );
}

function rowLogs() {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("cfg_logs_canal").setLabel("Definir Canal").setEmoji("📋").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("cfg_logs_remover").setLabel("Remover").setEmoji("🗑️").setStyle(ButtonStyle.Danger)
    );
}

function rowAutorole() {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("cfg_autorole_cargo").setLabel("Definir Cargo").setEmoji("🎭").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("cfg_autorole_remover").setLabel("Remover").setEmoji("🗑️").setStyle(ButtonStyle.Danger)
    );
}

function rowModeracao(interaction) {
    const blockInvite = general.get(`blockinvite_${interaction.guild.id}`) || false;
    const blockLink   = general.get(`blocklink_${interaction.guild.id}`)   || false;

    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId("cfg_mod_links")
            .setLabel(`Links: ${blockLink ? "Desativar" : "Ativar"}`)
            .setEmoji(blockLink ? "🔴" : "🟢")
            .setStyle(blockLink ? ButtonStyle.Danger : ButtonStyle.Success),
        new ButtonBuilder()
            .setCustomId("cfg_mod_invites")
            .setLabel(`Convites: ${blockInvite ? "Desativar" : "Ativar"}`)
            .setEmoji(blockInvite ? "🔴" : "🟢")
            .setStyle(blockInvite ? ButtonStyle.Danger : ButtonStyle.Success)
    );
}

function rowSugestoes() {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("cfg_sugestoes_canal").setLabel("Definir Canal").setEmoji("💡").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("cfg_sugestoes_remover").setLabel("Remover").setEmoji("🗑️").setStyle(ButtonStyle.Danger)
    );
}

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {
        const { customId } = interaction;
        if (!customId) return;

        if (customId === "cfg_menu_categoria") {
            if (!checkPerm(interaction)) return;
            const valor = interaction.values[0];

            const mapa = {
                welcome:   { embed: embedWelcome(interaction),   row: rowWelcome() },
                logs:      { embed: embedLogs(interaction),      row: rowLogs() },
                autorole:  { embed: embedAutorole(interaction),  row: rowAutorole() },
                moderacao: { embed: embedModeracao(interaction), row: rowModeracao(interaction) },
                sugestoes: { embed: embedSugestoes(interaction), row: rowSugestoes() }
            };

            const pagina = mapa[valor];
            if (!pagina) return;

            await interaction.update({ embeds: [pagina.embed], components: [pagina.row] });
        }

        if (customId === "cfg_welcome_canal") {
            if (!checkPerm(interaction)) return;

            const select = new ChannelSelectMenuBuilder()
                .setCustomId("cfg_welcome_canal_select")
                .setPlaceholder("Selecione o canal de boas-vindas...")
                .addChannelTypes(ChannelType.GuildText);

            await interaction.update({
                embeds: [embedBase(interaction, "👋 Boas-vindas — Canal", "Selecione abaixo o canal onde as mensagens de boas-vindas serão enviadas:")],
                components: [new ActionRowBuilder().addComponents(select)]
            });
        }

        if (customId === "cfg_welcome_canal_select") {
            if (!checkPerm(interaction)) return;
            const canal = interaction.values[0];
            general.set(`welcome.canal_${interaction.guild.id}`, canal);

            await interaction.update({
                embeds: [embedWelcome(interaction)],
                components: [rowWelcome()]
            });
        }

        if (customId === "cfg_welcome_imagem") {
            if (!checkPerm(interaction)) return;

            const modal = new ModalBuilder()
                .setCustomId("cfg_welcome_imagem_modal")
                .setTitle("Imagem de Boas-vindas");

            const input = new TextInputBuilder()
                .setCustomId("cfg_welcome_imagem_url")
                .setLabel("URL da imagem de fundo")
                .setPlaceholder("https://... (ou 'remover' para limpar)")
                .setStyle(TextInputStyle.Short)
                .setValue(general.get(`welcome.imagem_${interaction.guild.id}`) || "")
                .setRequired(false);

            modal.addComponents(new ActionRowBuilder().addComponents(input));
            await interaction.showModal(modal);
        }

        if (customId === "cfg_welcome_imagem_modal") {
            if (!checkPerm(interaction)) return;
            const url = interaction.fields.getTextInputValue("cfg_welcome_imagem_url").trim();

            if (url.toLowerCase() === "remover" || url === "") {
                general.delete(`welcome.imagem_${interaction.guild.id}`);
            } else {
                general.set(`welcome.imagem_${interaction.guild.id}`, url);
            }

            await interaction.reply({
                embeds: [embedWelcome(interaction)],
                components: [rowWelcome()],
                flags: 64
            });
        }

        if (customId === "cfg_welcome_remover") {
            if (!checkPerm(interaction)) return;
            general.delete(`welcome.canal_${interaction.guild.id}`);
            general.delete(`welcome.imagem_${interaction.guild.id}`);

            await interaction.update({
                embeds: [embedWelcome(interaction)],
                components: [rowWelcome()]
            });
        }

        if (customId === "cfg_logs_canal") {
            if (!checkPerm(interaction)) return;

            const select = new ChannelSelectMenuBuilder()
                .setCustomId("cfg_logs_canal_select")
                .setPlaceholder("Selecione o canal de logs...")
                .addChannelTypes(ChannelType.GuildText);

            await interaction.update({
                embeds: [embedBase(interaction, "📋 Logs — Canal", "Selecione abaixo o canal de logs do servidor:")],
                components: [new ActionRowBuilder().addComponents(select)]
            });
        }

        if (customId === "cfg_logs_canal_select") {
            if (!checkPerm(interaction)) return;
            const canal = interaction.values[0];
            general.set(`logs.canal_${interaction.guild.id}`, canal);

            await interaction.update({
                embeds: [embedLogs(interaction)],
                components: [rowLogs()]
            });
        }

        if (customId === "cfg_logs_remover") {
            if (!checkPerm(interaction)) return;
            general.delete(`logs.canal_${interaction.guild.id}`);

            await interaction.update({
                embeds: [embedLogs(interaction)],
                components: [rowLogs()]
            });
        }

        if (customId === "cfg_autorole_cargo") {
            if (!checkPerm(interaction)) return;

            const select = new RoleSelectMenuBuilder()
                .setCustomId("cfg_autorole_cargo_select")
                .setPlaceholder("Selecione o cargo automático...");

            await interaction.update({
                embeds: [embedBase(interaction, "🎭 Autorole — Cargo", "Selecione o cargo que novos membros receberão automaticamente:")],
                components: [new ActionRowBuilder().addComponents(select)]
            });
        }

        if (customId === "cfg_autorole_cargo_select") {
            if (!checkPerm(interaction)) return;
            const cargo = interaction.values[0];
            general.set(`autorole_${interaction.guild.id}`, cargo);

            await interaction.update({
                embeds: [embedAutorole(interaction)],
                components: [rowAutorole()]
            });
        }

        if (customId === "cfg_autorole_remover") {
            if (!checkPerm(interaction)) return;
            general.delete(`autorole_${interaction.guild.id}`);

            await interaction.update({
                embeds: [embedAutorole(interaction)],
                components: [rowAutorole()]
            });
        }

        if (customId === "cfg_mod_links") {
            if (!checkPerm(interaction)) return;
            const atual = general.get(`blocklink_${interaction.guild.id}`) || false;
            general.set(`blocklink_${interaction.guild.id}`, !atual);

            await interaction.update({
                embeds: [embedModeracao(interaction)],
                components: [rowModeracao(interaction)]
            });
        }

        if (customId === "cfg_mod_invites") {
            if (!checkPerm(interaction)) return;
            const atual = general.get(`blockinvite_${interaction.guild.id}`) || false;
            general.set(`blockinvite_${interaction.guild.id}`, !atual);

            await interaction.update({
                embeds: [embedModeracao(interaction)],
                components: [rowModeracao(interaction)]
            });
        }

        if (customId === "cfg_sugestoes_canal") {
            if (!checkPerm(interaction)) return;

            const select = new ChannelSelectMenuBuilder()
                .setCustomId("cfg_sugestoes_canal_select")
                .setPlaceholder("Selecione o canal de sugestões...")
                .addChannelTypes(ChannelType.GuildText);

            await interaction.update({
                embeds: [embedBase(interaction, "💡 Sugestões — Canal", "Selecione o canal onde os membros poderão enviar sugestões:")],
                components: [new ActionRowBuilder().addComponents(select)]
            });
        }

        if (customId === "cfg_sugestoes_canal_select") {
            if (!checkPerm(interaction)) return;
            const canal = interaction.values[0];
            general.set("ticket.definicoes.sugestoes", canal);

            await interaction.update({
                embeds: [embedSugestoes(interaction)],
                components: [rowSugestoes()]
            });
        }

        if (customId === "cfg_sugestoes_remover") {
            if (!checkPerm(interaction)) return;
            general.delete("ticket.definicoes.sugestoes");

            await interaction.update({
                embeds: [embedSugestoes(interaction)],
                components: [rowSugestoes()]
            });
        }
    }
};
