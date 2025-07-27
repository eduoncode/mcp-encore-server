import {
  Model,
  Column,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  DataType,
} from "sequelize-typescript";

/**
 * Classe base para todos os modelos Sequelize
 * Fornece funcionalidades comuns e padroniza a estrutura básica
 *
 * Características:
 * - ID auto-incrementável
 * - Timestamps automáticos (createdAt, updatedAt)
 * - Métodos utilitários para manipulação de dados
 * - Type safety com generics
 */
export abstract class BaseModel<
  TModelAttributes extends object = any,
  TCreationAttributes extends object = TModelAttributes,
> extends Model<TModelAttributes, TCreationAttributes> {
  /**
   * Chave primária auto-incrementável
   */
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: number;

  /**
   * Data de criação do registro
   */
  @CreatedAt
  declare createdAt: Date;

  /**
   * Data da última atualização do registro
   */
  @UpdatedAt
  declare updatedAt: Date;

  /**
   * Converte para JSON limpo (sem metadados do Sequelize)
   * Remove propriedades internas do Sequelize que não devem ser expostas
   */
  toCleanJSON(): Record<string, any> {
    const json = this.toJSON() as Record<string, any>;
    // Remove propriedades que começam com _
    const cleanJson: Record<string, any> = {};

    for (const [key, value] of Object.entries(json)) {
      if (!key.startsWith("_")) {
        cleanJson[key] = value;
      }
    }

    return cleanJson;
  }

  /**
   * Atualiza os próprios dados do modelo
   * Wrapper para o método update() com melhor type safety
   */
  async updateSelf(data: Partial<TModelAttributes>): Promise<this> {
    return this.update(data);
  }

  /**
   * Recarrega os dados do modelo a partir do banco de dados
   * Wrapper para o método reload() com melhor tratamento de errors
   */
  async refresh(): Promise<this> {
    try {
      return await this.reload();
    } catch (error) {
      throw new Error(`Failed to refresh model: ${error}`);
    }
  }

  /**
   * Verifica se o modelo é novo (não foi salvo no banco)
   */
  get isNew(): boolean {
    return this.isNewRecord;
  }

  /**
   * Verifica se o modelo foi modificado
   */
  get isDirty(): boolean {
    return this.changed() !== false;
  }

  /**
   * Retorna os campos que foram modificados
   */
  get changedFields(): string[] {
    const changed = this.changed();
    return Array.isArray(changed) ? changed : [];
  }
}
