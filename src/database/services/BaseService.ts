import type { Transaction } from "sequelize";
import { DatabaseConnectionService } from "../connection";

/**
 * Classe base para todos os serviços que precisam de acesso ao banco de dados
 *
 * Responsabilidades:
 * - Gerenciar inicialização do banco de dados
 * - Fornecer acesso seguro à instância do Sequelize
 * - Implementar padrão DRY para operações comuns
 * - Gerenciar transações
 */
export abstract class BaseService {
  private static initialized = false;
  protected databaseService: DatabaseConnectionService;

  constructor() {
    this.databaseService = DatabaseConnectionService.getInstance();
  }

  /**
   * Garante que os modelos do banco de dados estejam inicializados
   * Este método deve ser chamado no início de qualquer operação que acesse o banco
   */
  protected async ensureInitialized(): Promise<void> {
    if (!BaseService.initialized) {
      await this.databaseService.ensureInitialized();
      BaseService.initialized = true;
    }
  }

  /**
   * Obtém a instância do Sequelize de forma segura
   */
  protected getSequelize() {
    return this.databaseService.getSequelize();
  }

  /**
   * Executa uma operação dentro de uma transação
   * Automaticamente faz rollback em caso de erro
   */
  protected async withTransaction<T>(
    operation: (transaction: Transaction) => Promise<T>
  ): Promise<T> {
    await this.ensureInitialized();
    const sequelize = this.getSequelize();

    return await sequelize.transaction(async (transaction: Transaction) => {
      return await operation(transaction);
    });
  }

  /**
   * Verifica se a conexão com o banco está ativa
   */
  protected async isConnected(): Promise<boolean> {
    try {
      await this.databaseService.testConnection();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Reseta o estado de inicialização (útil para testes)
   */
  static resetInitialization(): void {
    BaseService.initialized = false;
  }

  /**
   * Força reconexão com o banco de dados
   */
  protected async reconnect(): Promise<void> {
    await this.databaseService.reconnect();
    BaseService.initialized = false;
    await this.ensureInitialized();
  }
}
