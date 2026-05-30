const { JsonDatabase } = require("wio.db");

const general = new JsonDatabase({ databasePath: "./DataBaseJson/general.json" });
const tickets = new JsonDatabase({ databasePath: "./DataBaseJson/ticket.json" });
const xpDb = new JsonDatabase({ databasePath: "./DataBaseJson/xp.json" });
const xpConfig = new JsonDatabase({ databasePath: "./DataBaseJson/xpConfig.json" });

module.exports = { general, tickets, xpDb, xpConfig };
