import log from "encore.dev/log";
import { Database } from "./core/Database";

/**
 * Exemplo de uso demonstrando o workflow completo
 * da classe Database incluindo o método recreateConnection
 */
async function demonstrateConnectionWorkflow() {
  log.info("=== Demonstração do Workflow de Conexão ===");

  const database = new Database();

  try {
    log.info("2. Verificando status da conexão...");
    const isConnected = await database.isConnected();
    log.info(
      `Status da conexão: ${isConnected ? "Conectado" : "Desconectado"}`
    );

    log.info("3. Desconectando do banco de dados...");
    await database.disconnect();

    log.info("4. Verificando conexão após desconectar...");
    const isConnectedAfterDisconnect = await database.isConnected();
    log.info(
      `Status após desconexão: ${
        isConnectedAfterDisconnect ? "Conectado" : "Desconectado"
      }`
    );

    log.info("5. Recriando conexão...");
    await database.recreateConnection();

    log.info("6. Verificando nova conexão...");
    const isReconnected = await database.isConnected();
    log.info(
      `Status após recriar: ${isReconnected ? "Conectado" : "Desconectado"}`
    );

    log.info("7. Limpando conexão final...");
    await database.disconnect();

    log.info("=== Demonstração concluída com sucesso! ===");
  } catch (error) {
    log.error("Erro durante a demonstração:", error);
  }
}

/**
 * Teste simples para verificar se a instância é criada corretamente
 */
function testDatabaseInstantiation() {
  log.info("=== Teste de Instanciação ===");

  try {
    const database = new Database();
    const sequelize = database.getSequelize();

    if (sequelize) {
      log.info("✓ Instância do Database criada com sucesso");
      log.info("✓ Instância do Sequelize obtida com sucesso");
    } else {
      log.error("✗ Falha ao obter instância do Sequelize");
    }
  } catch (error) {
    log.error("✗ Erro ao criar instância do Database:", error);
  }
}

if (require.main === module) {
  (async () => {
    testDatabaseInstantiation();
    log.info("\n");
    await demonstrateConnectionWorkflow();
  })();
}

export { demonstrateConnectionWorkflow, testDatabaseInstantiation };
