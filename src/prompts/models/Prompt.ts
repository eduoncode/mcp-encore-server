import {
  AutoRegister,
  BaseModel,
  createJsonField,
  createStringField,
  Table,
} from "../../database/core";

@AutoRegister("prompts")
@Table({
  tableName: "prompts",
  schema: "dbo",
  timestamps: true,
  underscored: true,
})
export class Prompt extends BaseModel {
  @createStringField({
    required: true,
    unique: true,
    length: [3, 250],
  })
  declare name: string;

  @createStringField({
    required: false,
    unique: false,
    length: [0, 500],
  })
  declare description: string;

  @createStringField({
    required: true,
    unique: false,
    length: [3, 500],
  })
  declare template_content: string;

  @createJsonField({
    required: false,
    validate: "schema",
  })
  declare arguments_schema: any;

  public static async findByName(name: string) {
    return this.findOne({ where: { name } });
  }

  // // Inicialização customizada (opcional)
  // public static async initializeModel(sequelize: any): Promise<void> {
  //   log.info("Prompt model custom initialization completed");
  // }
}

export default Prompt;
