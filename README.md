# MCP Encore Server

Servidor MCP (Model Context Protocol) com Encore.dev + Sequelize-TypeScript.

## Configuração Rápida

```bash
# 1. Setup ambiente
./setup-dev.sh  # Linux/macOS
# ou setup-dev.ps1  # Windows

# 2. Banco de dados
docker-compose up -d

# 3. Executar
encore run
```

## Configuração de Ambiente

### Variáveis de Ambiente

```bash
# Database
DB_HOST=127.0.0.1
DB_PORT=1433
DB_USERNAME=sa
DB_PASSWORD=EncorePassword123!
DB_DATABASE=encore_dev
DB_DIALECT=mssql

# MCP Server
MCP_SERVER_NAME=MCPServer
MCP_SERVER_VERSION=1.0.0
```

### Docker Services

- **SQL Server**: `localhost:1433`
- **Adminer**: `localhost:8080`

## Arquitetura do Sistema

```text
src/
├── database/           # Core de banco de dados
│   ├── core/          # Classes base (BaseModel, Database)
│   ├── models/        # Decorators e factories
│   └── connection/    # Gerenciamento de conexão
├── tools/             # Módulo de ferramentas MCP
├── resources/         # Módulo de recursos MCP
├── mcp/              # Core do servidor MCP
└── shared/           # Utilitários compartilhados
```

### Fluxo de Dados

```text
Cliente MCP → Encore.dev API → Serviços → Repository → Sequelize → SQL Server
                     ↓
              Auto-registry de Modelos
                     ↓
              Inicialização Automática
```

## Implementação de Novos Modelos

### 1. Estrutura Base

```typescript
// src/[modulo]/models/NovoModelo.ts
import { BaseModel, AutoRegister, createStringField } from "@/database";

@AutoRegister("nome_tabela", "dbo")
@Table({ tableName: "nome_tabela", schema: "dbo" })
export class NovoModelo extends BaseModel {
  @createStringField({ required: true, unique: true })
  declare nome: string;

  @createTextField({ required: true })
  declare descricao: string;

  // Métodos estáticos para busca
  static async findByNome(nome: string): Promise<NovoModelo | null> {
    return this.findOne({ where: { nome } });
  }
}
```

### 2. Repository Pattern

```typescript
// src/[modulo]/core/NovoModeloRepository.ts
import { BaseService } from "@/database";

export class NovoModeloRepository extends BaseService {
  async create(data: any): Promise<NovoModelo> {
    await this.ensureInitialized();
    return NovoModelo.create(data);
  }

  async findById(id: number): Promise<NovoModelo | null> {
    await this.ensureInitialized();
    return NovoModelo.findByPk(id);
  }
}
```

### 3. API Routes

```typescript
// src/[modulo]/routes/createNovoModelo.ts
import { api } from "encore.dev/api";

export const createNovoModelo = api(
  { expose: true, method: "POST", path: "/[modulo]" },
  async (req: CreateRequest): Promise<CreateResponse> => {
    return repository.create(req);
  }
);
```

### 4. Exports do Módulo

```typescript
// src/[modulo]/index.ts
export * from "./models";
export * from "./core/NovoModeloRepository";
export * from "./types/[modulo].types";
```

## Field Factories Disponíveis

```typescript
// Campos básicos
@createStringField({ required: true, length: [1, 100] })
@createTextField({ required: false, maxLength: 1000 })
@createNumericField({ required: true, min: 0 })
@createJsonField({ validate: "object" })

// Decorators especiais
@JsonField({ optional: true, defaultValue: {} })
@AutoRegister("tabela", "schema")
```

## Comandos de Desenvolvimento

```bash
# Gerar cliente OpenAPI
encore gen client --lang=openapi --output=api.yaml

# Executar com watch
encore run --watch

# Testes
npm test

# Database
docker-compose logs -f mssql
```

## Estrutura de Módulos

Cada módulo segue o padrão:

```text
[modulo]/
├── encore.service.ts    # Definição do serviço
├── index.ts            # Exports principais
├── models/             # Modelos Sequelize
├── core/               # Repositories e lógica
├── routes/             # Endpoints da API
└── types/              # TypeScript types
```

O auto-registry garante que todos os modelos sejam inicializados automaticamente ao usar `@AutoRegister`.

## ⚙️ Comandos Úteis

```bash
# Gerar Swagger/OpenAPI
encore gen client --lang=openapi --output=swagger.yaml
```
