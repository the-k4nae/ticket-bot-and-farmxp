const { ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder, ButtonBuilder, ActionRowBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "sorteio",
    description: "[ 🎉 Moderação ] Crie um sorteio no servidor!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "premio",
            description: "O que será sorteado?",
            type: ApplicationCommandOptionType.String,
            required: true
        },
        {
            name: "duracao",
            description: "Duração em minutos (ex: 1, 5, 60)",
            type: ApplicationCommandOptionType.Integer,
            required: true,
            min_value: 1,
            max_value: 10080
        },
        {
            name: "canal",
            description: "Canal onde o sorteio será publicado (padrão: atual)",
            type: ApplicationCommandOptionType.Channel,
            required: false
        }
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
            return interaction.reply({ content: "❌ | Você precisa de `Gerenciar Mensagens` para criar sorteios.", flags: 64 });
        }

        const premio = interaction.options.getString("premio");
        const duracao = interaction.options.getInteger("duracao");
        const canal = interaction.options.getChannel("canal") || interaction.channel;
        const fim = Math.floor((Date.now() + duracao * 60 * 1000) / 1000);

        const embed = new EmbedBuilder()
            .setTitle("🎉 NOVO SORTEIO!")
            .setDescription(`**Prêmio:** ${premio}\n\n🕐 **Término:** <t:${fim}:R> (<t:${fim}:F>)\n🎟️ **Para participar:** Clique no botão abaixo!\n👮 **Criado por:** ${interaction.user}`)
            .setColor("#00FFFF")
            .setFooter({ text: `${interaction.guild.name} • Termina em: ${duracao} minutos`, iconURL: interaction.guild.iconURL() })
            .setTimestamp(new Date(fim * 1000));

        const botao = new ButtonBuilder()
            .setCustomId(`sorteio_participar`)
            .setLabel("🎉 Participar")
            .setStyle(1);

        const row = new ActionRowBuilder().addComponents(botao);

        const msgSorteio = await canal.send({ embeds: [embed], components: [row] });
        await interaction.reply({ content: `✅ Sorteio criado em ${canal}!`, flags: 64 });

        const participantes = new Set();
        const coletor = msgSorteio.createMessageComponentCollector({ time: duracao * 60 * 1000 });

        coletor.on("collect", async i => {
            if (participantes.has(i.user.id)) {
                return i.reply({ content: "❌ Você já está participando!", flags: 64 });
            }
            participantes.add(i.user.id);
            i.reply({ content: "✅ Você entrou no sorteio! Boa sorte! 🍀", flags: 64 });
        });

        coletor.on("end", async () => {
            const embedFim = new EmbedBuilder().setTitle("🎉 SORTEIO ENCERRADO").setColor("#FF0000").setTimestamp();

            if (participantes.size === 0) {
                embedFim.setDescription(`**Prêmio:** ${premio}\n\n❌ Ninguém participou do sorteio.`);
            } else {
                const vencedor = [...participantes][Math.floor(Math.random() * participantes.size)];
                embedFim.setDescription(`**Prêmio:** ${premio}\n\n🏆 **Vencedor:** <@${vencedor}>\n🎟️ **Participantes:** ${participantes.size}`);
                canal.send(`🎉 Parabéns <@${vencedor}>! Você ganhou **${premio}**!`);
            }

            await msgSorteio.edit({ embeds: [embedFim], components: [] });
        });
    }
};
