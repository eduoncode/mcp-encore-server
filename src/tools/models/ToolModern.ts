import log from "encore.dev/log";
import {
  AutoRegister,
  BaseModel,
  Table,
  createStringField,
  createTextField,
  createJsonField,
} from "../../database/core";

export interface ToolInputSchema {
  type: "object";
  properties: Record<string, any>;
  required?: string[];
}

export interface ToolAnnotations {
  readOnlyHint?: boolean;
  destructiveHint?: boolean;
  [key: string]: any;
}

export interface ToolAttributes {
  id: number;
  name: string;
  description: string;
  inputSchema: ToolInputSchema;
  implementationPath: string;
  annotations?: ToolAnnotations;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ToolCreationAttributes
  extends Omit<ToolAttributes, "id" | "createdAt" | "updatedAt"> {
  id?: number;
}

@AutoRegister("tools")
@Table({
  tableName: "tools",
  schema: "dbo",
  timestamps: true,
  underscored: true,
})
export class Tool extends BaseModel {
  @createStringField({
    required: true,
    unique: true,
    length: [1, 255],
  })
  declare name: string;

  @createTextField({ required: true })
  declare description: string;

  @createJsonField({
    required: true,
    validate: "schema",
  })
  declare inputSchema: ToolInputSchema;

  @createStringField({
    required: true,
    length: [1, 500],
  })
  declare implementationPath: string;

  @createJsonField({
    required: false,
    validate: "object",
  })
  declare annotations: ToolAnnotations;

  // Métodos de negócio simplificados
  public isReadOnly(): boolean {
    return this.annotations?.readOnlyHint === true;
  }

  public isDestructive(): boolean {
    return this.annotations?.destructiveHint === true;
  }

  public getAnnotation(key: string): any {
    return this.annotations?.[key];
  }

  public setAnnotation(key: string, value: any): void {
    if (!this.annotations) {
      this.annotations = {};
    }
    this.annotations[key] = value;
  }

  // Métodos estáticos simplificados
  public static async findByName(name: string): Promise<Tool | null> {
    return this.findOne({ where: { name } });
  }

  public static async findByImplementationPath(path: string): Promise<Tool[]> {
    return this.findAll({ where: { implementationPath: path } });
  }

  public static async findReadOnlyTools(): Promise<Tool[]> {
    return this.findAll({
      where: {
        annotations: {
          readOnlyHint: true,
        },
      },
    });
  }

  public static async findDestructiveTools(): Promise<Tool[]> {
    return this.findAll({
      where: {
        annotations: {
          destructiveHint: true,
        },
      },
    });
  }

  // Inicialização customizada (opcional - o registry já cuida do básico)
  public static async initializeModel(sequelize: any): Promise<void> {
    // Inicialização customizada específica do Tool, se necessária
    // O registry já cuida da inicialização básica
    log.info("Tool model custom initialization completed");
  }
}

export default Tool;
