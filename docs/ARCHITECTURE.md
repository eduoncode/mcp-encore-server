# 🏛️ Arquitetura - MCP Encore Server

Visão geral da arquitetura e como os componentes se relacionam.

## 🎯 Visão Geral

O MCP Encore Server é um servidor Model Context Protocol construído com arquitetura de microserviços usando Encore.dev. Cada serviço é independente mas compartilha configurações centrais de banco de dados.

```shell
┌─────────────────────────────────────────────────────────────┐
│                     MCP Encore Server                       │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ Tools       │  │ Resources   │  │ MCP         │         │
│  │ Service     │  │ Service     │  │ Service     │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
├─────────────────────────────────────────────────────────────┤
│              Shared Database Configuration                  │
│                    (SQL Server)                            │
└─────────────────────────────────────────────────────────────┘
```

## 🏗️ Componentes Principais

### 🚀 Encore.dev Framework

- **Routing**: Gerenciamento automático de rotas
- **API Generation**: Documentação e clientes auto-gerados
- **Service Discovery**: Comunicação entre serviços
- **Configuration**: Ambiente e secrets centralizados

### 🗄️ Database Layer

- **Sequelize-TypeScript**: ORM principal
- **SQL Server**: Banco de dados central
- **Schema**: Único schema `dbo` para todos os serviços
- **Migrations**: Automáticas via sync (desenvolvimento)

### 🎭 Model Context Protocol

- **Tools**: Ferramentas que AI pode executar
- **Resources**: Recursos que AI pode acessar
- **Server**: Implementação do protocolo MCP

## 📊 Fluxo de Dados

### 🔄 Requisição API Típica

```text
Client Request
    ↓
Encore.dev Router
    ↓
Service Endpoint
    ↓
Repository Layer
    ↓
Sequelize Model
    ↓
SQL Server Database
    ↓
Response Chain (reverse)
```

### 📝 Exemplo Detalhado

```mermaid
sequenceDiagram
    participant C as Client
    participant E as Encore Router
    participant S as Service
    participant R as Repository
    participant DB as SQL Server

    C->>E: POST /tools
    E->>S: createTool(data)
    S->>S: validate(data)
    S->>R: ToolRepository.create(data)
    R->>DB: INSERT INTO dbo.tools
    DB-->>R: Created record
    R-->>S: Tool instance
    S-->>E: Success response
    E-->>C: HTTP 200 + data
```

## 🏢 Estrutura de Serviços

### 📁 Padrão de Organização

Cada serviço segue uma estrutura consistente:

```tree
src/[service-name]/
├── encore.service.ts       # Configuração Encore
├── models/                 # Definições de dados
│   ├── index.ts           # Exports centralizados
│   └── Model.ts           # Modelo Sequelize
├── routes/                # Endpoints da API
│   ├── create.ts         # POST operations
│   ├── read.ts           # GET operations
│   ├── update.ts         # PUT/PATCH operations
│   ├── delete.ts         # DELETE operations
│   └── status.ts         # Health checks
├── core/                  # Lógica de negócio
│   └── Repository.ts     # Acesso a dados
└── interfaces/           # Types TypeScript
    └── types.ts
```

### 🔗 Comunicação entre Serviços

```typescript
// Exemplo: Tools service usando Resources
import { ResourceRepository } from "../resources/core/Repository";

export const validateToolResource = async (resourceId: number) => {
  const resource = await ResourceRepository.findById(resourceId);
  if (!resource) {
    throw new Error("Resource not found");
  }
  return resource;
};
```

## 🗄️ Camada de Dados

### 📊 Schema Database

```sql
-- Estrutura simplificada
dbo.tools
├── id (INTEGER, PK, AUTO_INCREMENT)
├── name (NVARCHAR(255), UNIQUE)
├── description (NVARCHAR(MAX))
├── input_schema (NVARCHAR(MAX))  -- JSON as TEXT
├── implementation_path (NVARCHAR(500))
├── annotations (NVARCHAR(MAX))   -- JSON as TEXT
├── created_at (DATETIMEOFFSET)
└── updated_at (DATETIMEOFFSET)

dbo.resources
├── id (INTEGER, PK, AUTO_INCREMENT)
├── uri (NVARCHAR(255), UNIQUE)
├── name (NVARCHAR(255), UNIQUE)
├── description (NVARCHAR(255))
├── mime_type (NVARCHAR(255))
├── content_source_config (NVARCHAR(MAX))  -- JSON as TEXT
├── created_at (DATETIMEOFFSET)
└── updated_at (DATETIMEOFFSET)
```

### 🔄 Padrão Repository

```typescript
// Abstração da camada de dados
abstract class BaseRepository<T> {
  abstract findAll(): Promise<T[]>;
  abstract findById(id: number): Promise<T | null>;
  abstract create(data: any): Promise<T>;
  abstract update(id: number, data: any): Promise<T | null>;
  abstract delete(id: number): Promise<boolean>;
}

// Implementação específica
class ToolRepository extends BaseRepository<Tool> {
  // Métodos específicos do domínio
  static async findByName(name: string): Promise<Tool | null> {
    return Tool.findOne({ where: { name } });
  }
}
```

## 🎭 Model Context Protocol

### 🔧 Implementação MCP

O projeto implementa o MCP (Model Context Protocol) para comunicação com modelos de AI:

```typescript
interface MCPTool {
  name: string; // Nome único da ferramenta
  description: string; // Descrição para o AI
  inputSchema: ToolInputSchema; // Schema JSON dos parâmetros
  annotations?: {
    // Metadados opcionais
    readOnlyHint?: boolean;
    destructiveHint?: boolean;
  };
}

interface MCPResource {
  uri: string; // URI único do recurso
  name: string; // Nome para exibição
  description?: string; // Descrição opcional
  mimeType: string; // Tipo MIME do conteúdo
}
```

### 🚦 Endpoints MCP

```typescript
// Tools disponíveis para AI
GET /tools              → Lista todas as ferramentas
GET /tools/:name        → Detalhes de uma ferramenta
POST /tools/call        → Executa uma ferramenta

// Resources disponíveis para AI
GET /resources          → Lista todos os recursos
GET /resources/:uri     → Conteúdo de um recurso
POST /resources/search  → Busca recursos
```

## 🔧 Configuração Centralizada

### 📄 Database Configuration

```typescript
// src/database/config.ts
export const SEQUELIZE_TYPESCRIPT_CONFIG = new Sequelize({
  database: process.env.DB_NAME || "encore_dev",
  dialect: "mssql",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "1433"),
  username: process.env.DB_USER || "sa",
  password: process.env.DB_PASSWORD || "",
  // ... outras configurações
});

export const initializeModels = async (): Promise<void> => {
  // Registra todos os modelos
  await Tool.initializeModel(SEQUELIZE_TYPESCRIPT_CONFIG);
  await Resource.initializeModel(SEQUELIZE_TYPESCRIPT_CONFIG);
  // ... outros modelos
};
```

### 🌍 Environment Variables

```env
# Database
DB_HOST=localhost
DB_PORT=1433
DB_NAME=encore_dev
DB_USER=sa
DB_PASSWORD=EncorePassword123!

# SQL Server específico
DATABASE_ENCRYPT=false
DATABASE_TRUST_SERVER_CERT=true
DB_LOGGING=true
DB_SYNCHRONIZE=true

# Application
NODE_ENV=development
LOG_LEVEL=info
```

## 🚀 Deploy e Scaling

### 🏗️ Arquitetura de Deploy

```tree
Production Environment
├── Load Balancer
├── MCP Encore Server Instances
│   ├── Instance 1 (Tools, Resources, MCP)
│   ├── Instance 2 (Tools, Resources, MCP)
│   └── Instance N (Auto-scaling)
└── SQL Server Database
    ├── Primary Instance
    └── Read Replicas (optional)
```

### 📊 Monitoramento

```typescript
// Health checks em cada serviço
export const healthCheck = api(
  { method: "GET", path: "/[service]/status" },
  async (): Promise<HealthStatus> => {
    return {
      status: "healthy",
      timestamp: new Date().toISOString(),
      service: "[service-name]",
      database: await checkDatabaseConnection(),
      memory: process.memoryUsage(),
    };
  }
);
```

## 🔒 Segurança

### 🛡️ Camadas de Segurança

1. **Input Validation**: Todas as entradas são validadas
2. **SQL Injection Protection**: Sequelize ORM previne
3. **Data Sanitization**: Limpeza de dados antes do armazenamento
4. **Error Handling**: Não vaza informações sensíveis
5. **Logging**: Auditoria de operações críticas

### 🔑 Autenticação (Futura)

```typescript
// Placeholder para autenticação futura
interface AuthContext {
  userId?: number;
  permissions: string[];
  apiKey?: string;
}

// Middleware de autenticação
const requireAuth = (permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Implementar validação de auth
  };
};
```

## 📈 Performance

### ⚡ Otimizações Implementadas

1. **Database Indexing**: Campos únicos têm índices automáticos
2. **Connection Pooling**: Pool de conexões configurado
3. **Pagination**: Todas as listas suportam paginação
4. **Caching**: Preparado para cache futuro

### 📊 Métricas Importantes

```typescript
// Métricas que devem ser monitoradas
interface PerformanceMetrics {
  databaseConnectionTime: number; // ms
  averageResponseTime: number; // ms
  requestsPerSecond: number;
  errorRate: number; // %
  memoryUsage: NodeJS.MemoryUsage;
}
```

## 🔮 Extensibilidade

### ➕ Adicionando Novos Serviços

1. Criar pasta `src/new-service/`
2. Implementar modelo Sequelize
3. Criar endpoints da API
4. Registrar no sistema de banco
5. Atualizar documentação

### 🔌 Integrações Futuras

- **Authentication Provider** (Auth0, Firebase)
- **Message Queue** (Redis, RabbitMQ)
- **File Storage** (Azure Blob, S3)
- **Monitoring** (DataDog, New Relic)
- **Cache Layer** (Redis, Memcached)

## 📚 Referências Técnicas

- [Encore.dev Documentation](https://encore.dev/docs)
- [Sequelize TypeScript](https://sequelize.org/docs/v6/other-topics/typescript/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [SQL Server Data Types](https://docs.microsoft.com/en-us/sql/t-sql/data-types/)

---

**🎯 Próximos Passos**: Consulte o [Guia de Desenvolvimento](./DEVELOPER_GUIDE.md) para começar a implementar.
