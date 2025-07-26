import log from "encore.dev/log";
import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  CreatedAt,
  UpdatedAt,
} from "sequelize-typescript";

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

@Table({
  tableName: "tools",
  schema: "dbo",
  timestamps: true,
  underscored: true,
})
export class Tool extends Model<ToolAttributes, ToolCreationAttributes> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: number;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
    unique: true,
    validate: {
      notEmpty: true,
      len: [1, 255],
    },
  })
  declare name: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
    validate: {
      notEmpty: true,
    },
  })
  declare description: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
    validate: {
      notEmpty: true,
      isValidSchema(value: any) {
        let parsedValue = value;
        if (typeof value === "string") {
          try {
            parsedValue = JSON.parse(value);
          } catch (error) {
            throw new Error("Input schema must be valid JSON");
          }
        }

        if (
          !parsedValue ||
          typeof parsedValue !== "object" ||
          Array.isArray(parsedValue)
        ) {
          throw new Error("Input schema must be a valid JSON object");
        }

        if (!parsedValue.type || !parsedValue.properties) {
          throw new Error("Input schema must have type and properties");
        }

        if (parsedValue.type !== "object") {
          throw new Error("Input schema type must be 'object'");
        }

        if (
          typeof parsedValue.properties !== "object" ||
          Array.isArray(parsedValue.properties)
        ) {
          throw new Error("Input schema properties must be an object");
        }
      },
    },
    get() {
      const rawValue = this.getDataValue("inputSchema");
      if (typeof rawValue === "string") {
        try {
          return JSON.parse(rawValue);
        } catch {
          return rawValue;
        }
      }
      return rawValue;
    },
    set(value: ToolInputSchema | string) {
      if (typeof value === "string") {
        this.setDataValue("inputSchema", value);
      } else {
        this.setDataValue("inputSchema", JSON.stringify(value));
      }
    },
  })
  declare inputSchema: ToolInputSchema;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
    validate: {
      notEmpty: true,
      len: [1, 500],
    },
  })
  declare implementationPath: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
    defaultValue: null,
    get() {
      const rawValue = this.getDataValue("annotations");
      if (typeof rawValue === "string") {
        try {
          return JSON.parse(rawValue);
        } catch {
          return null;
        }
      }
      return rawValue;
    },
    set(value: ToolAnnotations | null) {
      this.setDataValue("annotations", value ? JSON.stringify(value) : null);
    },
  })
  declare annotations: ToolAnnotations;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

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

  public static async initializeModel(sequelize: any): Promise<void> {
    if (!sequelize.models.Tool) {
      sequelize.addModels([Tool]);
      log.info("Tool model added to Sequelize instance");
    }

    try {
      const queryInterface = sequelize.getQueryInterface();
      const tableExists = await queryInterface
        .showAllTables()
        .then((tables: any[]) => {
          return tables.some((table) => {
            // Handle different return types from different SQL dialects
            let tableName: string;
            if (typeof table === "string") {
              tableName = table;
            } else if (typeof table === "object" && table.tableName) {
              tableName = table.tableName;
            } else if (typeof table === "object" && table.TABLE_NAME) {
              tableName = table.TABLE_NAME;
            } else if (typeof table === "object" && table.name) {
              tableName = table.name;
            } else {
              // Try to convert to string as fallback
              tableName = String(table);
            }

            const lowerTableName = tableName.toLowerCase();
            return (
              lowerTableName === "tools" ||
              lowerTableName === "dbo.tools" ||
              lowerTableName.endsWith(".tools")
            );
          });
        });

      if (!tableExists) {
        log.info("Tools table does not exist, creating...");
        await sequelize.models.Tool.sync({ force: false });
        log.info("Tools table created successfully");
      } else {
        log.info("Tools table already exists");
      }
    } catch (error) {
      console.error("Error checking/creating tools table:", error);
      throw error;
    }
  }
}

export default Tool;
