import log from "encore.dev/log";
import {
  AllowNull,
  AutoIncrement,
  Column,
  CreatedAt,
  DataType,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt,
} from "sequelize-typescript";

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

@Table({
  tableName: "resources",
  schema: "dbo",
  timestamps: true,
  underscored: true,
})
export class Resource extends Model<
  ResourceAttributes,
  ResourceCreationAttributes
> {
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
      isUrl: true,
    },
  })
  declare uri: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
    unique: true,
    validate: {
      notEmpty: true,
      len: [3, 100],
    },
  })
  declare name: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
    validate: {
      len: [0, 500],
    },
  })
  declare description: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
    validate: {
      notEmpty: true,
      len: [3, 100],
    },
  })
  declare mime_type: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
    validate: {
      isValidConfig(value: any) {
        if (value === null || value === undefined || value === "") {
          return;
        }

        if (typeof value === "string") {
          try {
            JSON.parse(value);
          } catch (error) {
            throw new Error("Invalid JSON format for content source config");
          }
        } else if (typeof value === "object") {
          // Se for um objeto, convertemos para string JSON
          try {
            JSON.stringify(value);
          } catch (error) {
            throw new Error("Invalid JSON object for content source config");
          }
        } else {
          throw new Error(
            "Content source config must be a valid JSON string or object"
          );
        }
      },
    },
  })
  declare content_source_config: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  public static async initializeModel(sequelize: any): Promise<void> {
    if (!sequelize.models.Resource) {
      sequelize.addModels([Resource]);
      log.info("Resource model added to Sequelize instance");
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
              lowerTableName === "resources" ||
              lowerTableName === "dbo.resources" ||
              lowerTableName.endsWith(".resources")
            );
          });
        });

      if (!tableExists) {
        log.info("Resources table does not exist, creating...");
        await sequelize.models.Resource.sync({ force: false });
        log.info("Resources table created successfully");
      } else {
        log.info("Resources table already exists");
      }
    } catch (error) {
      console.error("Error checking/creating resources table:", error);
      throw error;
    }
  }
}

export default Resource;
