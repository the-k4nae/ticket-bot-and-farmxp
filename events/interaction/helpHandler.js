const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder } = require("discord.js");

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {
        // Handler para menu de selecao de categoria do help
        if (interaction.isStringSelectMenu() && interaction.customId === "help_category_select") {
            const categoria = interaction.values[0].replace("help_", "");
            
            const comandosCategoria = getComandosPorCategoria(client, categoria);
            
            if (comandosCategoria.length === 0) {
                return interaction.update({
                    content: "Nenhum comando encontrado nesta categoria.",
                    embeds: [],
                    components: []
                });
            }
            
            const embed = new EmbedBuilder()
                .setAuthor({ 
                    name: `Categoria: ${capitalize(categoria)}`, 
                    iconURL: client.user.displayAvatarURL() 
                })
                .setColor(getCategoriaColor(categoria))
                .setDescription(comandosCategoria.map(cmd => 
                    `**/${cmd.name}**\n> ${cmd.description || "Sem descricao"}`
                ).join("\n\n"))
                .setFooter({ 
                    text: `${comandosCategoria.length} comandos | Use /help <comando> para mais detalhes`,
                    iconURL: interaction.user.displayAvatarURL()
                })
                .setTimestamp();
            
            // Recria o menu de selecao
            const selectOptions = getCategorias().map(cat => ({
                label: capitalize(cat),
                value: `help_${cat}`,
                description: getCategoriaDescription(cat),
                default: cat === categoria
            }));
            
            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId("help_category_select")
                .setPlaceholder("Selecione uma categoria")
                .addOptions(selectOptions);
            
            const row = new ActionRowBuilder().addComponents(selectMenu);
            
            const rowButtons = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId("help_back_main")
                    .setLabel("Voltar ao Inicio")
                    .setStyle(2)
                    .setEmoji("1302020774709952572"),
                new ButtonBuilder()
                    .setLabel("Suporte")
                    .setStyle(5)
                    .setURL("https://discord.gg/292A4JYuVe")
                    .setEmoji("1302020863339663370")
            );
            
            await interaction.update({ embeds: [embed], components: [row, rowButtons] });
        }
        
        // Handler para botao de voltar ao menu principal
        if (interaction.isButton() && interaction.customId === "help_back_main") {
            const embedPrincipal = new EmbedBuilder()
                .setAuthor({ 
                    name: `${client.user.username} - Central de Ajuda`, 
                    iconURL: client.user.displayAvatarURL() 
                })
                .setDescription(
                    `Bem-vindo ao sistema de ajuda!\n\n` +
                    `Use o menu abaixo para navegar entre as categorias de comandos.\n\n` +
                    `**Estatisticas:**\n` +
                    `Total de comandos: \`${client.slashCommands.size}\`\n` +
                    `Servidores: \`${client.guilds.cache.size}\`\n` +
                    `Usuarios: \`${client.users.cache.size}\``
                )
                .setColor("#00FFFF")
                .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
                .setFooter({ 
                    text: `Solicitado por ${interaction.user.username}`,
                    iconURL: interaction.user.displayAvatarURL()
                })
                .setTimestamp();
            
            const selectOptions = getCategorias().map(cat => ({
                label: capitalize(cat),
                value: `help_${cat}`,
                description: getCategoriaDescription(cat)
            }));
            
            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId("help_category_select")
                .setPlaceholder("Selecione uma categoria")
                .addOptions(selectOptions);
            
            const row = new ActionRowBuilder().addComponents(selectMenu);
            
            const rowButtons = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setLabel("Suporte")
                    .setStyle(5)
                    .setURL("https://discord.gg/292A4JYuVe")
                    .setEmoji("1302020863339663370"),
                new ButtonBuilder()
                    .setCustomId("help_refresh")
                    .setLabel("Atualizar")
                    .setStyle(2)
                    .setEmoji("1302020493779402872")
            );
            
            await interaction.update({ embeds: [embedPrincipal], components: [row, rowButtons] });
        }
        
        // Handler para botao de atualizar
        if (interaction.isButton() && interaction.customId === "help_refresh") {
            await interaction.deferUpdate();
            
            const embedAtualizado = new EmbedBuilder()
                .setAuthor({ 
                    name: `${client.user.username} - Central de Ajuda`, 
                    iconURL: client.user.displayAvatarURL() 
                })
                .setDescription(
                    `Bem-vindo ao sistema de ajuda!\n\n` +
                    `Use o menu abaixo para navegar entre as categorias de comandos.\n\n` +
                    `**Estatisticas (Atualizadas):**\n` +
                    `Total de comandos: \`${client.slashCommands.size}\`\n` +
                    `Servidores: \`${client.guilds.cache.size}\`\n` +
                    `Usuarios: \`${client.users.cache.size}\`\n` +
                    `Ping: \`${client.ws.ping}ms\``
                )
                .setColor("#00FF00")
                .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
                .setFooter({ 
                    text: `Atualizado por ${interaction.user.username}`,
                    iconURL: interaction.user.displayAvatarURL()
                })
                .setTimestamp();
            
            await interaction.editReply({ embeds: [embedAtualizado] });
        }
    }
};

// Funcoes auxiliares
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function getCategorias() {
    return ["configuracao", "moderacao", "informacao", "diversao", "ticket", "xp", "utilidades"];
}

function getCategoriaDescription(categoria) {
    const descriptions = {
        "configuracao": "Comandos para configurar o bot",
        "moderacao": "Comandos de moderacao",
        "informacao": "Comandos informativos",
        "diversao": "Comandos de entretenimento",
        "ticket": "Sistema de tickets",
        "xp": "Sistema de niveis e XP",
        "utilidades": "Comandos utilitarios"
    };
    return descriptions[categoria] || "Categoria de comandos";
}

function getCategoriaColor(categoria) {
    const colors = {
        "configuracao": "#9B59B6",
        "moderacao": "#E74C3C",
        "informacao": "#3498DB",
        "diversao": "#F39C12",
        "ticket": "#2ECC71",
        "xp": "#E67E22",
        "utilidades": "#1ABC9C"
    };
    return colors[categoria] || "#00FFFF";
}

function getComandosPorCategoria(client, categoria) {
    const categoriaMap = {
        "configuracao": ["configurar", "setlogs", "setwelcome", "setsugestoes", "autorole", "blockinvite", "blocklink"],
        "moderacao": ["ban", "kick", "mute", "limpar", "lock", "aviso", "anuncio", "sorteio"],
        "informacao": ["help", "ping", "botinfo", "serverinfo", "userinfo", "avatar", "membros"],
        "diversao": ["abraco", "kiss", "tapa", "ship", "flipcoin", "jokempo", "perguntar", "reverse", "roletarussa"],
        "ticket": ["painel", "closeall", "cleardm", "debug", "nuke", "staffhub", "rdefaults"],
        "xp": ["rank", "top", "xpconfig", "setlevelup", "setroles"],
        "utilidades": ["lembrete", "sugestao", "skin"]
    };
    
    const comandosNaCategoria = categoriaMap[categoria] || [];
    
    return comandosNaCategoria
        .map(name => client.slashCommands.get(name))
        .filter(cmd => cmd !== undefined);
}
