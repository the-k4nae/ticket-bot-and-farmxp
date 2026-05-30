/**
 * Sistema de backup automatico para dados JSON
 * Garante recuperacao de dados em caso de corrupcao
 */

const fs = require("fs");
const path = require("path");
const { info, error, warn } = require("./logger");

// Configuracoes
const BACKUP_DIR = path.join(__dirname, "..", "backups");
const DATABASE_DIR = path.join(__dirname, "..", "DataBaseJson");
const MAX_BACKUPS = 10;
const BACKUP_INTERVAL = 3600000; // 1 hora

// Arquivos a fazer backup
const FILES_TO_BACKUP = [
    "general.json",
    "ticket.json",
    "xp.json",
    "xpConfig.json"
];

/**
 * Cria diretorio de backups se nao existir
 */
function ensureBackupDir() {
    if (!fs.existsSync(BACKUP_DIR)) {
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
        info("Backup", "Diretorio de backups criado");
    }
}

/**
 * Gera nome do arquivo de backup com timestamp
 * @param {string} filename - Nome do arquivo original
 * @returns {string} Nome do backup
 */
function getBackupFilename(filename) {
    const timestamp = new Date().toISOString()
        .replace(/[:.]/g, "-")
        .replace("T", "_")
        .substring(0, 19);
    
    const basename = path.basename(filename, ".json");
    return `${basename}_${timestamp}.json`;
}

/**
 * Faz backup de um arquivo
 * @param {string} filename - Nome do arquivo a fazer backup
 * @returns {boolean} true se sucesso
 */
function backupFile(filename) {
    try {
        const sourcePath = path.join(DATABASE_DIR, filename);
        
        if (!fs.existsSync(sourcePath)) {
            warn("Backup", `Arquivo nao encontrado: ${filename}`);
            return false;
        }
        
        ensureBackupDir();
        
        const backupFilename = getBackupFilename(filename);
        const backupPath = path.join(BACKUP_DIR, backupFilename);
        
        // Le o arquivo e valida JSON
        const content = fs.readFileSync(sourcePath, "utf8");
        JSON.parse(content); // Valida JSON
        
        // Escreve backup
        fs.writeFileSync(backupPath, content);
        
        info("Backup", `Backup criado: ${backupFilename}`);
        return true;
        
    } catch (err) {
        error("Backup", `Erro ao fazer backup de ${filename}: ${err.message}`);
        return false;
    }
}

/**
 * Faz backup de todos os arquivos configurados
 * @returns {Object} Resultado do backup
 */
function backupAll() {
    const results = {
        success: [],
        failed: [],
        timestamp: new Date().toISOString()
    };
    
    info("Backup", "Iniciando backup completo...");
    
    for (const filename of FILES_TO_BACKUP) {
        if (backupFile(filename)) {
            results.success.push(filename);
        } else {
            results.failed.push(filename);
        }
    }
    
    info("Backup", `Backup completo: ${results.success.length} sucesso, ${results.failed.length} falhas`);
    
    // Limpa backups antigos
    cleanOldBackups();
    
    return results;
}

/**
 * Lista backups disponiveis para um arquivo
 * @param {string} filename - Nome do arquivo original
 * @returns {Array} Lista de backups
 */
function listBackups(filename) {
    try {
        ensureBackupDir();
        
        const basename = path.basename(filename, ".json");
        const files = fs.readdirSync(BACKUP_DIR);
        
        return files
            .filter(f => f.startsWith(basename + "_") && f.endsWith(".json"))
            .map(f => {
                const filepath = path.join(BACKUP_DIR, f);
                const stats = fs.statSync(filepath);
                return {
                    filename: f,
                    path: filepath,
                    size: stats.size,
                    created: stats.mtime
                };
            })
            .sort((a, b) => b.created - a.created);
            
    } catch (err) {
        error("Backup", `Erro ao listar backups: ${err.message}`);
        return [];
    }
}

/**
 * Restaura um backup
 * @param {string} backupFilename - Nome do arquivo de backup
 * @param {string} targetFilename - Nome do arquivo destino
 * @returns {boolean} true se sucesso
 */
function restoreBackup(backupFilename, targetFilename) {
    try {
        const backupPath = path.join(BACKUP_DIR, backupFilename);
        const targetPath = path.join(DATABASE_DIR, targetFilename);
        
        if (!fs.existsSync(backupPath)) {
            error("Backup", `Backup nao encontrado: ${backupFilename}`);
            return false;
        }
        
        // Le e valida backup
        const content = fs.readFileSync(backupPath, "utf8");
        JSON.parse(content); // Valida JSON
        
        // Faz backup do arquivo atual antes de restaurar
        if (fs.existsSync(targetPath)) {
            const currentBackup = getBackupFilename(`pre_restore_${targetFilename}`);
            fs.copyFileSync(targetPath, path.join(BACKUP_DIR, currentBackup));
        }
        
        // Restaura
        fs.writeFileSync(targetPath, content);
        
        info("Backup", `Restaurado: ${backupFilename} -> ${targetFilename}`);
        return true;
        
    } catch (err) {
        error("Backup", `Erro ao restaurar backup: ${err.message}`);
        return false;
    }
}

/**
 * Restaura o backup mais recente de um arquivo
 * @param {string} filename - Nome do arquivo
 * @returns {boolean} true se sucesso
 */
function restoreLatest(filename) {
    const backups = listBackups(filename);
    
    if (backups.length === 0) {
        warn("Backup", `Nenhum backup encontrado para: ${filename}`);
        return false;
    }
    
    return restoreBackup(backups[0].filename, filename);
}

/**
 * Remove backups antigos mantendo apenas os N mais recentes
 */
function cleanOldBackups() {
    try {
        ensureBackupDir();
        
        for (const filename of FILES_TO_BACKUP) {
            const backups = listBackups(filename);
            
            if (backups.length > MAX_BACKUPS) {
                const toDelete = backups.slice(MAX_BACKUPS);
                
                for (const backup of toDelete) {
                    fs.unlinkSync(backup.path);
                    info("Backup", `Backup antigo removido: ${backup.filename}`);
                }
            }
        }
        
    } catch (err) {
        error("Backup", `Erro ao limpar backups antigos: ${err.message}`);
    }
}

/**
 * Verifica integridade dos arquivos de dados
 * @returns {Object} Resultado da verificacao
 */
function verifyIntegrity() {
    const results = {
        valid: [],
        invalid: [],
        missing: []
    };
    
    for (const filename of FILES_TO_BACKUP) {
        const filepath = path.join(DATABASE_DIR, filename);
        
        if (!fs.existsSync(filepath)) {
            results.missing.push(filename);
            continue;
        }
        
        try {
            const content = fs.readFileSync(filepath, "utf8");
            JSON.parse(content);
            results.valid.push(filename);
        } catch {
            results.invalid.push(filename);
        }
    }
    
    return results;
}

/**
 * Repara arquivos corrompidos restaurando backups
 * @returns {Object} Resultado do reparo
 */
function repairCorrupted() {
    const integrity = verifyIntegrity();
    const repaired = [];
    const failed = [];
    
    for (const filename of integrity.invalid) {
        warn("Backup", `Arquivo corrompido detectado: ${filename}`);
        
        if (restoreLatest(filename)) {
            repaired.push(filename);
        } else {
            failed.push(filename);
        }
    }
    
    // Cria arquivos faltantes vazios
    for (const filename of integrity.missing) {
        try {
            const filepath = path.join(DATABASE_DIR, filename);
            fs.writeFileSync(filepath, "{}");
            info("Backup", `Arquivo criado: ${filename}`);
            repaired.push(filename);
        } catch {
            failed.push(filename);
        }
    }
    
    return { repaired, failed };
}

/**
 * Obtem estatisticas de backups
 * @returns {Object} Estatisticas
 */
function getBackupStats() {
    ensureBackupDir();
    
    const stats = {
        totalBackups: 0,
        totalSize: 0,
        oldestBackup: null,
        newestBackup: null,
        byFile: {}
    };
    
    for (const filename of FILES_TO_BACKUP) {
        const backups = listBackups(filename);
        stats.byFile[filename] = backups.length;
        stats.totalBackups += backups.length;
        
        for (const backup of backups) {
            stats.totalSize += backup.size;
            
            if (!stats.oldestBackup || backup.created < stats.oldestBackup) {
                stats.oldestBackup = backup.created;
            }
            
            if (!stats.newestBackup || backup.created > stats.newestBackup) {
                stats.newestBackup = backup.created;
            }
        }
    }
    
    return stats;
}

// Timer para backup automatico
let backupTimer = null;

/**
 * Inicia backup automatico
 * @param {number} interval - Intervalo em ms (default: 1 hora)
 */
function startAutoBackup(interval = BACKUP_INTERVAL) {
    if (backupTimer) {
        clearInterval(backupTimer);
    }
    
    // Backup inicial
    backupAll();
    
    // Agendamento
    backupTimer = setInterval(() => {
        info("Backup", "Executando backup automatico...");
        backupAll();
    }, interval);
    
    info("Backup", `Backup automatico iniciado (intervalo: ${interval / 60000} minutos)`);
}

/**
 * Para backup automatico
 */
function stopAutoBackup() {
    if (backupTimer) {
        clearInterval(backupTimer);
        backupTimer = null;
        info("Backup", "Backup automatico parado");
    }
}

module.exports = {
    backupFile,
    backupAll,
    listBackups,
    restoreBackup,
    restoreLatest,
    cleanOldBackups,
    verifyIntegrity,
    repairCorrupted,
    getBackupStats,
    startAutoBackup,
    stopAutoBackup,
    BACKUP_DIR,
    FILES_TO_BACKUP
};
