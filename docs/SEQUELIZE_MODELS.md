# 📝 Modelos Sequelize-TypeScript

Guia para criar novos modelos e tabelas. **Processo mais complexo do projeto**.

## ⚡ Resumo do Processo

1. **Interfaces** → Definir `ModelAttributes` e `ModelCreationAttributes`
2. **Modelo** → Classe com decorators `@Table`, `@Column`
3. **Inicialização** → Método `initializeModel` obrigatório
4. **Registro** → Adicionar em `database/config.ts`
5. **Repository** → Criar lógica de acesso a dados

## 🧩 Template Base

```typescript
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

export interface ModelAttributes {
  id: number;
  name: string;
  description: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ModelCreationAttributes
  extends Omit<ModelAttributes, "id" | "createdAt" | "updatedAt"> {
  id?: number;
}

@Table({
  tableName: "table_name",
  schema: "dbo", // OBRIGATÓRIO SQL Server
  timestamps: true,
  underscored: true,
})
export class ModelName extends Model<ModelAttributes, ModelCreationAttributes> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: number;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
    validate: { notEmpty: true, len: [3, 100] },
  })
  declare name: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
    validate: { len: [0, 500] },
  })
  declare description: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  // MÉTODO OBRIGATÓRIO
  public static async initializeModel(sequelize: any): Promise<void> {
    if (!sequelize.models.ModelName) {
      sequelize.addModels([ModelName]);
      log.info("ModelName model added to Sequelize instance");
    }

    try {
      const queryInterface = sequelize.getQueryInterface();
      const tableExists = await queryInterface
        .showAllTables()
        .then((tables: any[]) => {
          return tables.some((table) => {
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
              tableName = String(table);
            }

            const lowerTableName = tableName.toLowerCase();
            return (
              lowerTableName === "table_name" ||
              lowerTableName === "dbo.table_name" ||
              lowerTableName.endsWith(".table_name")
            );
          });
        });

      if (!tableExists) {
        log.info("Table does not exist, creating...");
        await sequelize.models.ModelName.sync({ force: false });
        log.info("Table created successfully");
      } else {
        log.info("Table already exists");
      }
    } catch (error) {
      console.error("Error checking/creating table:", error);
      throw error;
    }
  }
}
```

## 🔧 Configurações Específicas SQL Server

```typescript
// ❌ NÃO funciona no SQL Server
@Column(DataType.JSON)  // SQL Server não suporta JSON nativo

// ✅ USAR em seu lugar
@Column({
  type: DataType.TEXT,
  get() {
    const rawValue = this.getDataValue('fieldName');
    return rawValue ? JSON.parse(rawValue) : null;
  },
  set(value: any) {
    this.setDataValue('fieldName', value ? JSON.stringify(value) : null);
  }
})
```

**Campos Opcionais**: Nunca use `notEmpty` em campos `AllowNull(true)`

```typescript
// ❌ ERRO - conflito de validação
@AllowNull(true)
@Column({
  type: DataType.STRING,
  validate: { notEmpty: true }  // Conflita com AllowNull(true)
})

// ✅ CORRETO
@AllowNull(true)
@Column({
  type: DataType.STRING,
  validate: { len: [0, 500] }  // Apenas validações de tamanho
})
```

## 📂 Registro no Sistema

Adicionar em `src/database/config.ts`:

```typescript
export const initializeModels = async (sequelize: Sequelize): Promise<void> => {
  try {
    await Tool.initializeModel(sequelize);
    await Resource.initializeModel(sequelize);
    await NovoModelo.initializeModel(sequelize); // Adicionar aqui

    log.info("All models initialized successfully");
  } catch (error) {
    log.error("Error initializing models:", error);
    throw error;
  }
};
```

## 🚀 Repository Pattern (Opcional)

```typescript
import { NovoModelo, ModelCreationAttributes } from "../models";

export class NovoModeloRepository {
  static async findAll(): Promise<NovoModelo[]> {
    return NovoModelo.findAll({ order: [["id", "ASC"]] });
  }

  static async findById(id: number): Promise<NovoModelo | null> {
    return NovoModelo.findByPk(id);
  }

  static async create(data: ModelCreationAttributes): Promise<NovoModelo> {
    return NovoModelo.create(data);
  }

  static async update(
    id: number,
    data: Partial<ModelCreationAttributes>
  ): Promise<NovoModelo | null> {
    const [affectedCount] = await NovoModelo.update(data, { where: { id } });
    return affectedCount > 0 ? this.findById(id) : null;
  }

  static async delete(id: number): Promise<boolean> {
    const deletedCount = await NovoModelo.destroy({ where: { id } });
    return deletedCount > 0;
  }
}
```

## 🐛 Problemas Comuns

| Erro                         | Causa                                    | Solução                                       |
| ---------------------------- | ---------------------------------------- | --------------------------------------------- |
| `Cannot find data type json` | SQL Server não suporta JSON              | Use `DataType.TEXT` com getters/setters       |
| `Validation error: notEmpty` | Campo opcional com validação obrigatória | Remova `notEmpty` de campos `AllowNull(true)` |
| `Table doesn't exist`        | Faltou registrar em `config.ts`          | Adicione `initializeModel` no array           |
| `Model not found`            | Faltou exportar em `index.ts`            | Exporte o modelo corretamente                 |

## ✅ Checklist Final

- [ ] Interfaces TypeScript criadas
- [ ] Modelo com decorators corretos
- [ ] Schema `dbo` configurado
- [ ] Método `initializeModel` implementado
- [ ] Registrado em `database/config.ts`
- [ ] Exportado em `models/index.ts`
- [ ] Testado criação de tabela
- [ ] Repository criado (se necessário)

// 3. Interface para criação (sem campos auto-gerados)
export interface ModelCreationAttributes
extends Omit<ModelAttributes, "id" | "createdAt" | "updatedAt"> {
id?: number;
}

// 4. Classe do modelo
@Table({
tableName: "table_name",
schema: "dbo", // OBRIGATÓRIO para SQL Server
timestamps: true, // Adiciona createdAt/updatedAt
underscored: true, // Converte camelCase para snake_case
})
export class ModelName extends Model<ModelAttributes, ModelCreationAttributes> {
// 5. Campos da tabela...
// 6. Método de inicialização...
}

````shell

## 🛠️ Definindo Campos

### 🔑 Campo ID (Padrão)

```typescript
@PrimaryKey
@AutoIncrement
@Column(DataType.INTEGER)
declare id: number;
````

### 📝 Campo String Obrigatório

```typescript
@AllowNull(false)
@Column({
  type: DataType.STRING,
  unique: true,              // Se deve ser único
  validate: {
    notEmpty: true,
    len: [3, 100],          // Comprimento min/max
  },
})
declare fieldName: string;
```

### 📝 Campo String Opcional

```typescript
@AllowNull(true)
@Column({
  type: DataType.STRING,
  validate: {
    len: [0, 500],          // Permite strings vazias
  },
})
declare optionalField: string;
```

### 📄 Campo Texto Longo

```typescript
@AllowNull(false)
@Column({
  type: DataType.TEXT,      // Para textos longos
  validate: {
    notEmpty: true,
  },
})
declare description: string;
```

### 🗂️ Campo JSON (SQL Server)

```typescript
@AllowNull(true)
@Column({
  type: DataType.TEXT,      // SQL Server não tem JSON nativo
  validate: {
    isValidJSON(value: any) {
      if (value === null || value === undefined || value === "") {
        return; // Permite valores vazios
      }

      if (typeof value === "string") {
        try {
          JSON.parse(value);
        } catch (error) {
          throw new Error("Invalid JSON format");
        }
      } else if (typeof value === "object") {
        try {
          JSON.stringify(value);
        } catch (error) {
          throw new Error("Invalid JSON object");
        }
      } else {
        throw new Error("Must be valid JSON string or object");
      }
    },
  },
  get() {
    const rawValue = this.getDataValue("fieldName");
    if (typeof rawValue === "string") {
      try {
        return JSON.parse(rawValue);
      } catch {
        return rawValue;
      }
    }
    return rawValue;
  },
  set(value: any) {
    if (typeof value === "string") {
      this.setDataValue("fieldName", value);
    } else {
      this.setDataValue("fieldName", JSON.stringify(value));
    }
  },
})
declare jsonField: any;
```

### 📅 Campos de Timestamp (Padrão)

```typescript
@CreatedAt
declare createdAt: Date;

@UpdatedAt
declare updatedAt: Date;
```

## ⚠️ Tipos de Dados SQL Server

### 🔄 Mapeamento de Tipos

| Sequelize Type     | SQL Server Type  | Descrição        |
| ------------------ | ---------------- | ---------------- |
| `DataType.INTEGER` | `INTEGER`        | Números inteiros |
| `DataType.STRING`  | `NVARCHAR(255)`  | Texto curto      |
| `DataType.TEXT`    | `NVARCHAR(MAX)`  | Texto longo      |
| `DataType.BOOLEAN` | `BIT`            | Verdadeiro/Falso |
| `DataType.DATE`    | `DATETIMEOFFSET` | Data e hora      |

### 🚫 Tipos NÃO Suportados

- `DataType.JSON` ❌ (Use `DataType.TEXT`)
- `DataType.JSONB` ❌ (Use `DataType.TEXT`)

## 🔧 Método de Inicialização

Todo modelo DEVE ter um método estático `initializeModel`:

```typescript
public static async initializeModel(sequelize: any): Promise<void> {
  // 1. Registrar modelo no Sequelize
  if (!sequelize.models.ModelName) {
    sequelize.addModels([ModelName]);
    log.info("ModelName model added to Sequelize instance");
  }

  try {
    const queryInterface = sequelize.getQueryInterface();

    // 2. Verificar se tabela existe
    const tableExists = await queryInterface
      .showAllTables()
      .then((tables: any[]) => {
        return tables.some((table) => {
          let tableName: string;

          // Diferentes formatos de retorno do SQL Server
          if (typeof table === "string") {
            tableName = table;
          } else if (typeof table === "object" && table.tableName) {
            tableName = table.tableName;
          } else if (typeof table === "object" && table.TABLE_NAME) {
            tableName = table.TABLE_NAME;
          } else if (typeof table === "object" && table.name) {
            tableName = table.name;
          } else {
            tableName = String(table);
          }

          const lowerTableName = tableName.toLowerCase();
          return (
            lowerTableName === "table_name" ||
            lowerTableName === "dbo.table_name" ||
            lowerTableName.endsWith(".table_name")
          );
        });
      });

    // 3. Criar tabela se não existir
    if (!tableExists) {
      log.info("Table does not exist, creating...");
      await sequelize.models.ModelName.sync({ force: false });
      log.info("Table created successfully");
    } else {
      log.info("Table already exists");
    }
  } catch (error) {
    console.error("Error checking/creating table:", error);
    throw error;
  }
}
```

## 📦 Exportação do Modelo

### 📄 models/index.ts

```typescript
export { ModelName } from "./ModelName";
export type { ModelAttributes, ModelCreationAttributes } from "./ModelName";
```

### 📄 models/ModelName.ts

```typescript
export default ModelName;
```

## 🔗 Registrando no Sistema

### 📄 src/database/config.ts

```typescript
import { ModelName } from "../service-name/models";

// Adicionar na função initializeModels:
export const initializeModels = async (): Promise<void> => {
  try {
    await SEQUELIZE_TYPESCRIPT_CONFIG.authenticate();

    // Adicionar seu modelo aqui:
    await ModelName.initializeModel(SEQUELIZE_TYPESCRIPT_CONFIG);

    // Verificar se registrou:
    if (SEQUELIZE_TYPESCRIPT_CONFIG.models.ModelName) {
      log.info("ModelName model successfully registered.");
    } else {
      log.error("Failed to register ModelName model.");
      throw new Error("ModelName model registration failed");
    }

    // ... resto da configuração
  } catch (error) {
    log.error("Unable to connect to the database:", error);
    throw error;
  }
};
```

## 🧪 Testando seu Modelo

### 1. Verificar Registro

```typescript
// Deve aparecer nos logs:
// "ModelName model added to Sequelize instance"
// "ModelName model successfully registered."
```

### 2. Testar Criação

```typescript
const instance = await ModelName.create({
  field1: "valor1",
  field2: "valor2",
});
```

### 3. Verificar Tabela no Banco

```sql
SELECT * FROM dbo.table_name;
```

## 🚨 Problemas Comuns

### ❌ Erro: "Cannot find data type json"

**Solução**: Use `DataType.TEXT` ao invés de `DataType.JSON`

### ❌ Erro: Validação falha em campos opcionais

**Solução**:

- Use `@AllowNull(true)`
- Remova `notEmpty: true` das validações
- Trate valores nulos nas validações customizadas

### ❌ Modelo não registra

**Solução**:

- Verifique se está importado em `config.ts`
- Confirme que `initializeModel` é chamado
- Verifique logs de erro

### ❌ Tabela não é criada

**Solução**:

- Verifique nome da tabela no método `initializeModel`
- Confirme que schema `dbo` está configurado
- Verifique permissões de banco

## 📋 Checklist Final

- [ ] ✅ Interfaces TypeScript definidas
- [ ] ✅ Decoradores Sequelize configurados
- [ ] ✅ Tipos de dados compatíveis com SQL Server
- [ ] ✅ Validações implementadas corretamente
- [ ] ✅ Método `initializeModel` implementado
- [ ] ✅ Modelo exportado em `index.ts`
- [ ] ✅ Registrado em `database/config.ts`
- [ ] ✅ Testado criação de instância
- [ ] ✅ Tabela criada no banco de dados

## 💡 Dicas Importantes

1. **Sempre teste localmente** antes de fazer commit
2. **Siga os padrões** dos modelos existentes (`Tool.ts`, `Resource.ts`)
3. **Use logs** para debugar problemas de inicialização
4. **Documente campos complexos** com comentários
5. **Mantenha validações simples** sempre que possível

---

**🎯 Próximo Passo**: Após criar o modelo, considere criar um [Repository](./REPOSITORY_PATTERN.md) para organizar a lógica de dados.
