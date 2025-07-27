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
 * Classe base para todos os modelos
 * Fornece funcionalidades comuns e padroniza a estrutura básica
 */
export abstract class BaseModel<
  TModelAttributes extends object = any,
  TCreationAttributes extends object = TModelAttributes,
> extends Model<TModelAttributes, TCreationAttributes> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: number;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  /**
   * Converte para JSON limpo (sem metadados do Sequelize)
   */
  toCleanJSON(): any {
    return this.toJSON();
  }

  /**
   * Atualiza os próprios dados
   */
  async updateSelf(data: any): Promise<this> {
    return this.update(data);
  }

  /**
   * Recarrega os dados do banco
   */
  async refresh(): Promise<this> {
    return this.reload();
  }
}
