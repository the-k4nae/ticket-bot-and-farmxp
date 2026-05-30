const {
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder
} = require("discord.js");

module.exports = {
    name: "help",
    description: "Mostra todos os comandos disponiveis do bot",
    type: 1,
    options: [
        {
            name: "comando",
            description: "Nome de um comando especifico para ver detalhes",
            type: 3,
            required: false
        }
    ],
    run: async (client, interaction) => {
        const comandoEspecifico = interaction.options.getString("comando");
        
        // Organiza comandos por categoria
        const categorias = {
            "Configuracao": {
                emoji: "1246955036433453259",
                description: "Comandos para configurar o bot",
                commands: []
            },
            "Moderacao": {
                emoji: "1246953338541441036",
                description: "Comandos de moderacao do servidor",
                commands: []
            },
            "Informacao": {
                emoji: "1246953471111069786",
                description: "Comandos informativos",
                commands: []
            },
            "Diversao": {
                emoji: "1302020615192187031",
                description: "Comandos de entretenimento",
                commands: []
            },
            "Ticket": {
                emoji: "1258516598172418148",
                description: "Sistema de tickets/atendimento",
                commands: []
            },
            "XP": {
                emoji: "1302019727471804416",
                description: "Sistema de niveis e XP",
                commands: []
            },
            "Utilidades": {
                emoji: "1246953149009367173",
                description: "Comandos utilitarios",
                commands: []
            }
        };
        
        // Categoriza os comandos
        for (const [name, cmd] of client.slashCommands) {
            const categoria = getCategoria(cmd.name);
            if (categorias[categoria]) {
                categorias[categoria].commands.push({
                    name: cmd.name,
                    description: cmd.description || "Sem descricao"
                });
            }
        }
        
        // Se foi especificado um comando, mostra detalhes dele
        if (comandoEspecifico) {
            const cmd = client.slashCommands.get(comandoEspecifico.toLowerCase());
            
            if (!cmd) {
                return interaction.reply({
                    content: `Comando \`${comandoEspecifico}\` nao encontrado. Use \`/help\` para ver todos os comandos.`,
                    flags: 64
                });
            }
            
            const embedDetalhe = new EmbedBuilder()
                .setAuthor({ 
                    name: `Comando: /${cmd.name}`, 
                    iconURL: client.user.displayAvatarURL() 
                })
                .setDescription(cmd.description || "Sem descricao")
                .setColor("#00FFFF")
                .setTimestamp();
            
            // Adiciona opcoes se existirem
            if (cmd.options && cmd.options.length > 0) {
                const opcoesText = cmd.options.map(opt => {
                    const required = opt.required ? " (obrigatorio)" : " (opcional)";
                    return `\`${opt.name}\`${required}\n> ${opt.description || "Sem descricao"}`;
                }).join("\n\n");
                
                embedDetalhe.addFields({
                    name: "Opcoes",
                    value: opcoesText
                });
            }
            
            // Adiciona exemplo de uso
            let exemplo = `/${cmd.name}`;
            if (cmd.options && cmd.options.length > 0) {
                const params = cmd.options.map(opt => 
                    opt.required ? `<${opt.name}>` : `[${opt.name}]`
                ).join(" ");
                exemplo += ` ${params}`;
            }
            
            embedDetalhe.addFields({
                name: "Uso",
                value: `\`${exemplo}\``
            });
            
            embedDetalhe.setFooter({ 
                text: `Categoria: ${getCategoria(cmd.name)}`,
                iconURL: interaction.guild.iconURL()
            });
            
            return interaction.reply({ embeds: [embedDetalhe], flags: 64 });
        }
        
        // Embed principal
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
        
        // Adiciona resumo das categorias
        const resumo = Object.entries(categorias)
            .filter(([_, cat]) => cat.commands.length > 0)
            .map(([nome, cat]) => `<:emoji:${cat.emoji}> **${nome}** - ${cat.commands.length} comandos`)
            .join("\n");
        
        if (resumo) {
            embedPrincipal.addFields({
                name: "Categorias Disponiveis",
                value: resumo
            });
        }
        
        // Menu de selecao de categorias
        const selectOptions = Object.entries(categorias)
            .filter(([_, cat]) => cat.commands.length > 0)
            .map(([nome, cat]) => ({
                label: nome,
                value: `help_${nome.toLowerCase()}`,
                description: cat.description,
                emoji: cat.emoji
            }));
        
        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId("help_category_select")
            .setPlaceholder("Selecione uma categoria")
            .addOptions(selectOptions);
        
        const row = new ActionRowBuilder().addComponents(selectMenu);
        
        // Botoes adicionais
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
        
        await interaction.reply({ 
            embeds: [embedPrincipal], 
            components: [row, rowButtons],
            flags: 64 
        });
    }
};

/**
 * Determina a categoria de um comando baseado no nome
 * @param {string} commandName - Nome do comando
 * @returns {string} Categoria
 */
function getCategoria(commandName) {
    const categorias = {
        // Configuracao
        "configurar": "Configuracao",
        "setlogs": "Configuracao",
        "setwelcome": "Configuracao",
        "setsugestoes": "Configuracao",
        "autorole": "Configuracao",
        "blockinvite": "Configuracao",
        "blocklink": "Configuracao",
        
        // Moderacao
        "ban": "Moderacao",
        "kick": "Moderacao",
        "mute": "Moderacao",
        "limpar": "Moderacao",
        "lock": "Moderacao",
        "aviso": "Moderacao",
        "anuncio": "Moderacao",
        "sorteio": "Moderacao",
        
        // Informacao
        "help": "Informacao",
        "ping": "Informacao",
        "botinfo": "Informacao",
        "serverinfo": "Informacao",
        "userinfo": "Informacao",
        "avatar": "Informacao",
        "membros": "Informacao",
        
        // Diversao
        "abraco": "Diversao",
        "kiss": "Diversao",
        "tapa": "Diversao",
        "ship": "Diversao",
        "flipcoin": "Diversao",
        "jokempo": "Diversao",
        "perguntar": "Diversao",
        "reverse": "Diversao",
        "roletarussa": "Diversao",
        
        // Ticket
        "painel": "Ticket",
        "closeall": "Ticket",
        "cleardm": "Ticket",
        "debug": "Ticket",
        "nuke": "Ticket",
        "staffhub": "Ticket",
        "rdefaults": "Ticket",
        
        // XP
        "rank": "XP",
        "top": "XP",
        "xpconfig": "XP",
        "setlevelup": "XP",
        "setroles": "XP",
        
        // Utilidades
        "lembrete": "Utilidades",
        "sugestao": "Utilidades",
        "skin": "Utilidades"
    };
    
    return categorias[commandName] || "Utilidades";
}
