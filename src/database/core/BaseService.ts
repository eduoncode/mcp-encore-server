import { databaseService } from "../database";

/**
 * Classe base para todos os serviços que precisam de acesso ao banco de dados
 * Implementa o padrão DRY para inicialização dos modelos
 */
export abstract class BaseService {
  private static initialized = false;

  /**
   * Garante que os modelos do banco de dados estejam inicializados
   * Este método deve ser chamado no início de qualquer operação que acesse o banco
   */
  protected async ensureInitialized(): Promise<void> {
    if (!BaseService.initialized) {
      await databaseService.ensureInitialized();
      BaseService.initialized = true;
    }
  }

  /**
   * Reseta o estado de inicialização (útil para testes)
   */
  static resetInitialization(): void {
    BaseService.initialized = false;
  }
}
