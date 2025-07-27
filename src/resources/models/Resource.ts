import log from "encore.dev/log";
import {
  AutoRegister,
  BaseModel,
  Table,
  createStringField,
  createJsonField,
} from "../../database/core";

export interface ResourceAttributes {
  id: number;
  uri: string;
  name: string;
  description: string;
  mime_type: string;
  content_source_config: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ResourceCreationAttributes
  extends Omit<ResourceAttributes, "id" | "createdAt" | "updatedAt"> {
  id?: number;
}

@AutoRegister("resources")
@Table({
  tableName: "resources",
  schema: "dbo",
  timestamps: true,
  underscored: true,
})
export class Resource extends BaseModel {
  @createStringField({
    required: true,
    unique: true,
    length: [1, 500], // URLs podem ser maiores que 255
  })
  declare uri: string;

  @createStringField({
    required: true,
    unique: true,
    length: [3, 100],
  })
  declare name: string;

  @createStringField({
    required: false,
    length: [0, 500],
  })
  declare description: string;

  @createStringField({
    required: true,
    length: [3, 100],
  })
  declare mime_type: string;

  @createJsonField({
    required: false,
    validate: "object",
  })
  declare content_source_config: any;

  // Métodos de negócio específicos do Resource
  public static async findByUri(uri: string): Promise<Resource | null> {
    return this.findOne({ where: { uri } });
  }

  public static async findByMimeType(mimeType: string): Promise<Resource[]> {
    return this.findAll({ where: { mime_type: mimeType } });
  }

  public static async findByName(name: string): Promise<Resource | null> {
    return this.findOne({ where: { name } });
  }

  // Inicialização customizada (opcional)
  public static async initializeModel(sequelize: any): Promise<void> {
    log.info("Resource model custom initialization completed");
  }
}

export default Resource;
