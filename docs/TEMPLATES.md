# 📋 Templates Prontos para Uso

## 🚀 Template Completo: Novo Serviço

Use este template para criar um novo serviço completo rapidamente.

### 1. Estrutura de Pastas

```bash
mkdir -p src/[service-name]/{models,core,routes}
touch src/[service-name]/encore.service.ts
touch src/[service-name]/models/{[Model].ts,index.ts}
touch src/[service-name]/core/[Model]Repository.ts
touch src/[service-name]/routes/{create[Model].ts,get[Model].ts}
```

### 2. encore.service.ts

```typescript
import { Service } from "encore.dev/service";

export default new Service("[service-name]");
```

### 3. models/[Model].ts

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

export interface [Model]Attributes {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface [Model]CreationAttributes
  extends Omit<[Model]Attributes, "id" | "createdAt" | "updatedAt"> {
  id?: number;
}

@Table({
  tableName: "[models]",
  schema: "dbo",
  timestamps: true,
  underscored: true,
})
export class [Model] extends Model<[Model]Attributes, [Model]CreationAttributes> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: number;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
    validate: {
      notEmpty: true,
      len: [1, 255],
    },
  })
  declare name: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
    validate: {
      len: [0, 1000],
    },
  })
  declare description: string;

  @AllowNull(false)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  declare isActive: boolean;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  // Métodos de instância
  public toggle(): void {
    this.isActive = !this.isActive;
  }

  // Métodos estáticos
  public static async findByName(name: string): Promise<[Model] | null> {
    return this.findOne({ where: { name } });
  }

  public static async findActive(): Promise<[Model][]> {
    return this.findAll({ where: { isActive: true } });
  }

  // Inicialização do modelo
  public static async initializeModel(sequelize: any): Promise<void> {
    if (!sequelize.models.[Model]) {
      sequelize.addModels([[Model]]);
      log.info("[Model] model added to Sequelize instance");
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
              lowerTableName === "[models]" ||
              lowerTableName === "dbo.[models]" ||
              lowerTableName.endsWith(".[models]")
            );
          });
        });

      if (!tableExists) {
        log.info("[Model]s table does not exist, creating...");
        await sequelize.models.[Model].sync({ force: false });
        log.info("[Model]s table created successfully");
      } else {
        log.info("[Model]s table already exists");
      }
    } catch (error) {
      console.error("Error checking/creating [models] table:", error);
      throw error;
    }
  }
}

export default [Model];
```

### 4. models/index.ts

```typescript
export { [Model] } from "./[Model]";
export type { [Model]Attributes, [Model]CreationAttributes } from "./[Model]";
```

### 5. core/[Model]Repository.ts

```typescript
import log from "encore.dev/log";
import { [Model], [Model]CreationAttributes } from "../models";
import { databaseService } from "../../database/database";

export class [Model]Repository {
  constructor() {
    log.info("[Model]Repository initialized");
  }

  async create[Model](data: [Model]CreationAttributes): Promise<[Model]> {
    await databaseService.ensureInitialized();

    const sequelize = databaseService.getSequelize();
    if (!sequelize.models.[Model]) {
      log.error("[Model] model is not registered in Sequelize instance");
      throw new Error("[Model] model is not properly initialized");
    }

    try {
      log.info("[Model] data received:", JSON.stringify(data, null, 2));

      if (!data.name || data.name.trim() === "") {
        throw new Error("Name is required and cannot be empty");
      }

      const existing = await [Model].findByName(data.name);
      if (existing) {
        throw new Error("[Model] with this name already exists");
      }

      const item = await [Model].create(data);
      log.info(`[Model] created successfully: ${item.name}`);
      return item;
    } catch (error: any) {
      if (error.name === "SequelizeValidationError") {
        log.error("Validation errors:");
        error.errors?.forEach((e: any) => {
          log.error(
            ` - Field: ${e.path}, Message: ${e.message}, Value: ${JSON.stringify(e.value)}`
          );
        });
      }
      log.error("Failed to create [model]:", {
        name: error.name,
        message: error.message,
        errors: error.errors,
      });
      throw error;
    }
  }

  async get[Model]ById(id: number): Promise<[Model] | null> {
    await databaseService.ensureInitialized();
    return [Model].findByPk(id);
  }

  async get[Model]ByName(name: string): Promise<[Model] | null> {
    await databaseService.ensureInitialized();
    return [Model].findByName(name);
  }

  async getAll[Model]s(): Promise<[Model][]> {
    await databaseService.ensureInitialized();
    return [Model].findAll({ order: [["createdAt", "DESC"]] });
  }

  async getActive[Model]s(): Promise<[Model][]> {
    await databaseService.ensureInitialized();
    return [Model].findActive();
  }

  async update[Model](id: number, updateData: Partial<[Model]CreationAttributes>): Promise<[Model] | null> {
    await databaseService.ensureInitialized();

    const item = await [Model].findByPk(id);
    if (!item) {
      return null;
    }

    await item.update(updateData);
    return item;
  }

  async delete[Model](id: number): Promise<boolean> {
    await databaseService.ensureInitialized();

    const deleted = await [Model].destroy({ where: { id } });
    return deleted > 0;
  }

  async toggle[Model]Status(id: number): Promise<[Model] | null> {
    await databaseService.ensureInitialized();

    const item = await [Model].findByPk(id);
    if (!item) {
      return null;
    }

    item.toggle();
    await item.save();
    return item;
  }

  async search[Model]s(term: string): Promise<[Model][]> {
    await databaseService.ensureInitialized();

    return [Model].findAll({
      where: {
        [Op.or]: [
          { name: { [Op.like]: `%${term}%` } },
          { description: { [Op.like]: `%${term}%` } }
        ]
      },
      order: [["name", "ASC"]]
    });
  }

  async get[Model]sPaginated(page: number = 1, limit: number = 10): Promise<{
    items: [Model][];
    total: number;
    page: number;
    totalPages: number;
  }> {
    await databaseService.ensureInitialized();

    const offset = (page - 1) * limit;
    const { rows: items, count: total } = await [Model].findAndCountAll({
      limit,
      offset,
      order: [["createdAt", "DESC"]]
    });

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
}

export const [model]Repository = new [Model]Repository();
```

### 6. routes/create[Model].ts

```typescript
import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { [Model]CreationAttributes } from "../models";
import { [model]Repository } from "../core/[Model]Repository";

interface Create[Model]Request {
  name: string;
  description?: string;
  isActive?: boolean;
}

interface Create[Model]Response {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const create[Model] = api(
  {
    expose: true,
    method: "POST",
    path: "/[model]",
  },
  async (req: Create[Model]Request): Promise<Create[Model]Response> => {
    log.info(`Creating new [model]: ${req.name}`);

    try {
      const data: [Model]CreationAttributes = {
        name: req.name,
        description: req.description || "",
        isActive: req.isActive ?? true,
      };

      const item = await [model]Repository.create[Model](data);

      return {
        id: item.id,
        name: item.name,
        description: item.description || "",
        isActive: item.isActive,
        createdAt: item.createdAt?.toISOString() || "",
        updatedAt: item.updatedAt?.toISOString() || "",
      };
    } catch (error) {
      log.error("Error creating [model]:", error);
      throw error;
    }
  }
);
```

### 7. routes/get[Model].ts

```typescript
import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { [model]Repository } from "../core/[Model]Repository";

interface Get[Model]Request {
  id: number;
}

interface Get[Model]Response {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const get[Model]ById = api(
  {
    expose: true,
    method: "GET",
    path: "/[model]/:id",
  },
  async ({ id }: Get[Model]Request): Promise<Get[Model]Response> => {
    log.info(`Getting [model] by ID: ${id}`);

    try {
      const item = await [model]Repository.get[Model]ById(id);

      if (!item) {
        throw new Error("[Model] not found");
      }

      return {
        id: item.id,
        name: item.name,
        description: item.description || "",
        isActive: item.isActive,
        createdAt: item.createdAt?.toISOString() || "",
        updatedAt: item.updatedAt?.toISOString() || "",
      };
    } catch (error) {
      log.error("Error getting [model]:", error);
      throw error;
    }
  }
);

interface GetAll[Model]sResponse {
  items: Get[Model]Response[];
  total: number;
}

export const getAll[Model]s = api(
  {
    expose: true,
    method: "GET",
    path: "/[models]",
  },
  async (): Promise<GetAll[Model]sResponse> => {
    log.info("Getting all [models]");

    try {
      const items = await [model]Repository.getAll[Model]s();

      return {
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          description: item.description || "",
          isActive: item.isActive,
          createdAt: item.createdAt?.toISOString() || "",
          updatedAt: item.updatedAt?.toISOString() || "",
        })),
        total: items.length,
      };
    } catch (error) {
      log.error("Error getting [models]:", error);
      throw error;
    }
  }
);
```

---

## 🔧 Registro em Arquivos Existentes

### Em src/database/config.ts

```typescript
// Adicionar import
import { [Model] } from "../[service-name]/models";

// Em initializeModels(), adicionar:
await [Model].initializeModel(SEQUELIZE_TYPESCRIPT_CONFIG);

// Adicionar verificação:
if (SEQUELIZE_TYPESCRIPT_CONFIG.models.[Model]) {
  log.info("[Model] model successfully registered.");
} else {
  log.error("Failed to register [Model] model.");
  throw new Error("[Model] model registration failed");
}
```

### Em src/database/core/Database.ts

```typescript
// Adicionar import
import { [Model] } from "../../[service-name]/models";

// Em initializeModels(), adicionar:
if (!this.sequelizeInstance.models.[Model]) {
  log.warn("[Model] model not found, attempting manual registration...");
  await [Model].initializeModel(this.sequelizeInstance);
}

if (!this.sequelizeInstance.models.[Model]) {
  log.error("Failed to register [Model] model after manual attempt");
  throw new Error("[Model] model initialization failed");
}
```

---

## 📝 Scripts de Substituição

Use estes comandos para aplicar o template rapidamente:

```bash
#!/bin/bash
# Script: create-new-service.sh
# Uso: ./create-new-service.sh ServiceName service-name

SERVICE_CLASS=$1  # Ex: Product
SERVICE_NAME=$2   # Ex: products
MODEL_PLURAL=${SERVICE_NAME}  # Ex: products
MODEL_SINGULAR=${SERVICE_CLASS,,}  # Ex: product

# Criar estrutura de pastas
mkdir -p src/${SERVICE_NAME}/{models,core,routes}

# Copiar e adaptar templates
# (Substituir [Model], [service-name], [models], [model] nos arquivos)

echo "Service ${SERVICE_CLASS} created successfully!"
echo "Next steps:"
echo "1. Add imports to src/database/config.ts"
echo "2. Add imports to src/database/core/Database.ts"
echo "3. Test the new service"
```

### Para PowerShell (Windows)

```powershell
# Script: Create-NewService.ps1
# Uso: .\Create-NewService.ps1 -ServiceClass "Product" -ServiceName "products"

param(
    [Parameter(Mandatory=$true)]
    [string]$ServiceClass,

    [Parameter(Mandatory=$true)]
    [string]$ServiceName
)

$ModelPlural = $ServiceName
$ModelSingular = $ServiceClass.ToLower()

# Criar estrutura
New-Item -ItemType Directory -Path "src\$ServiceName\models" -Force
New-Item -ItemType Directory -Path "src\$ServiceName\core" -Force
New-Item -ItemType Directory -Path "src\$ServiceName\routes" -Force

Write-Host "Service $ServiceClass created successfully!" -ForegroundColor Green
Write-Host "Next steps:"
Write-Host "1. Add imports to src/database/config.ts"
Write-Host "2. Add imports to src/database/core/Database.ts"
Write-Host "3. Test the new service"
```

---

## 🧪 Template de Teste

### tests/[Model].test.ts

```typescript
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { [Model] } from "../src/[service-name]/models/[Model]";
import { SEQUELIZE_TYPESCRIPT_CONFIG } from "../src/database/config";

describe("[Model] Model", () => {
  beforeAll(async () => {
    await [Model].initializeModel(SEQUELIZE_TYPESCRIPT_CONFIG);
    await SEQUELIZE_TYPESCRIPT_CONFIG.sync({ force: true });
  });

  afterAll(async () => {
    await SEQUELIZE_TYPESCRIPT_CONFIG.close();
  });

  beforeEach(async () => {
    await [Model].destroy({ where: {}, truncate: true });
  });

  describe("Creation", () => {
    it("should create a [model] with valid data", async () => {
      const data = {
        name: "Test [Model]",
        description: "Test description",
        isActive: true,
      };

      const item = await [Model].create(data);

      expect(item.id).toBeDefined();
      expect(item.name).toBe("Test [Model]");
      expect(item.description).toBe("Test description");
      expect(item.isActive).toBe(true);
      expect(item.createdAt).toBeInstanceOf(Date);
      expect(item.updatedAt).toBeInstanceOf(Date);
    });

    it("should fail to create [model] without name", async () => {
      const data = {
        name: "",
        isActive: true,
      };

      await expect([Model].create(data)).rejects.toThrow();
    });

    it("should fail to create [model] with duplicate name", async () => {
      const data = {
        name: "Duplicate Name",
        isActive: true,
      };

      await [Model].create(data);
      await expect([Model].create(data)).rejects.toThrow();
    });
  });

  describe("Queries", () => {
    beforeEach(async () => {
      await [Model].bulkCreate([
        { name: "Active [Model] 1", isActive: true },
        { name: "Active [Model] 2", isActive: true },
        { name: "Inactive [Model]", isActive: false },
      ]);
    });

    it("should find [model] by name", async () => {
      const item = await [Model].findByName("Active [Model] 1");
      expect(item).toBeTruthy();
      expect(item?.name).toBe("Active [Model] 1");
    });

    it("should find only active [models]", async () => {
      const items = await [Model].findActive();
      expect(items).toHaveLength(2);
      expect(items.every(item => item.isActive)).toBe(true);
    });

    it("should toggle [model] status", async () => {
      const item = await [Model].create({
        name: "Toggle Test",
        isActive: true,
      });

      expect(item.isActive).toBe(true);

      item.toggle();
      await item.save();

      expect(item.isActive).toBe(false);
    });
  });

  describe("Validation", () => {
    it("should validate name length", async () => {
      const shortName = {
        name: "",
        isActive: true,
      };

      await expect([Model].create(shortName)).rejects.toThrow();

      const longName = {
        name: "a".repeat(256),
        isActive: true,
      };

      await expect([Model].create(longName)).rejects.toThrow();
    });

    it("should validate description length", async () => {
      const longDescription = {
        name: "Valid Name",
        description: "a".repeat(1001),
        isActive: true,
      };

      await expect([Model].create(longDescription)).rejects.toThrow();
    });
  });
});
```

---

## 📚 Referência Rápida de Substituições

Ao usar os templates, substitua:

- `[Model]` → Nome da classe do modelo (ex: `Product`, `User`, `BlogPost`)
- `[model]` → Nome em minúsculo (ex: `product`, `user`, `blogPost`)
- `[models]` → Nome plural em minúsculo (ex: `products`, `users`, `blogPosts`)
- `[service-name]` → Nome do serviço (ex: `products`, `users`, `blog`)

### Exemplo de Substituição Completa

Para criar um serviço de produtos:

```text
[Model] → Product
[model] → product
[models] → products
[service-name] → products
```

Resultado:

- `src/products/models/Product.ts`
- `src/products/core/ProductRepository.ts`
- `src/products/routes/createProduct.ts`
- `export const createProduct = api(...)`
- `class ProductRepository`

Este sistema de templates acelera significativamente o desenvolvimento de novos serviços mantendo consistência e padrões em todo o projeto.
