const fs = require("fs");
const path = require("path");
module.exports = async (client) => {
    const SlashsArray = [];
    const commandsFolder = path.join(__dirname, "../commands");

    const folders = fs.readdirSync(commandsFolder);

    for (const subfolder of folders) {
        const subfolderPath = path.join(commandsFolder, subfolder);
        if (!fs.statSync(subfolderPath).isDirectory()) continue;

        const files = fs.readdirSync(subfolderPath);

        for (const file of files) {
            if (!file.endsWith(".js")) continue;

            const filePath = path.join(subfolderPath, file);

            try {
                const command = require(filePath);
                if (!command?.name) continue;
                client.slashCommands.set(command.name, command);
                SlashsArray.push(command);
            } catch (err) {
                console.error(`[Handler] Erro ao carregar comando ${file}:`, err.message);
            }
        }
    }

    client.on("ready", async () => {
        client.guilds.cache.forEach((guild) => guild.commands.set(SlashsArray));
        console.log(`[Handler] ${SlashsArray.length} comandos registrados.`);
    });
};
