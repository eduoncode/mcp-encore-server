# 🎯 Boas Práticas - MCP Encore Server

Padrões e convenções para manter a qualidade e consistência do código.

## 📁 Estrutura e Organização

### 🏗️ Convenções de Nomenclatura

```shell
Arquivos:           PascalCase.ts (Model.ts, Service.ts)
Classes:            PascalCase (User, OrderService)
Interfaces:         PascalCase + sufixo (UserAttributes, CreateRequest)
Variáveis:          camelCase (userName, orderTotal)
Constantes:         UPPER_SNAKE_CASE (DB_HOST, API_VERSION)
Endpoints:          kebab-case (/user-profile, /order-history)
Tabelas:            snake_case (users, order_items)
```

### 📂 Organização de Pastas

```tree
src/[service]/
├── models/                 # Modelos Sequelize
├── routes/                 # Endpoints da API
├── core/                   # Lógica de negócio
├── interfaces/             # Types e interfaces
├── utils/                  # Utilitários específicos
└── encore.service.ts       # Configuração do serviço
```

## 🗄️ Modelos e Banco de Dados

### ✅ Boas Práticas

```typescript
// ✅ Use schema dbo sempre
@Table({
  tableName: "users",
  schema: "dbo",           // OBRIGATÓRIO
  timestamps: true,
  underscored: true,
})

// ✅ Interfaces bem definidas
export interface UserAttributes {
  id: number;
  email: string;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// ✅ Validações claras
@Column({
  type: DataType.STRING,
  validate: {
    notEmpty: true,
    isEmail: true,
    len: [5, 100],
  },
})
declare email: string;

// ✅ Campos JSON para SQL Server
@Column({
  type: DataType.TEXT,    // Use TEXT, não JSON
  get() {
    const raw = this.getDataValue("config");
    return raw ? JSON.parse(raw) : null;
  },
  set(value: any) {
    this.setDataValue("config", JSON.stringify(value));
  },
})
declare config: any;
```

### ❌ Evite

```typescript
// ❌ Schema incorreto
@Table({ tableName: "users" })  // Faltou schema: "dbo"

// ❌ Tipo JSON no SQL Server
@Column(DataType.JSON)          // Não funciona

// ❌ Validações conflitantes
@AllowNull(true)
@Column({
  validate: { notEmpty: true }  // Conflito!
})
```

## 🚦 APIs e Endpoints

### ✅ Estrutura Padrão

```typescript
// ✅ Endpoint bem estruturado
export const getUser = api(
  {
    method: "GET",
    path: "/users/:id",
    expose: true, // Para APIs públicas
  },
  async ({ id }: GetUserRequest): Promise<GetUserResponse> => {
    try {
      // Validação de entrada
      if (!id || id <= 0) {
        throw new Error("Invalid user ID");
      }

      // Lógica de negócio
      const user = await UserRepository.findById(id);

      if (!user) {
        throw new Error("User not found");
      }

      // Resposta estruturada
      return {
        data: user.toJSON(),
        message: "User retrieved successfully",
      };
    } catch (error) {
      log.error("Error getting user", { id, error: error.message });
      throw error;
    }
  }
);
```

### 🔄 Padrões de Response

```typescript
// ✅ Lista paginada
interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ✅ Item único
interface ItemResponse<T> {
  data: T;
  message?: string;
}

// ✅ Operação de sucesso
interface SuccessResponse {
  success: true;
  message: string;
  id?: number;
}

// ✅ Erro estruturado
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}
```

## 🏪 Repository Pattern

### ✅ Repository Bem Estruturado

```typescript
export class UserRepository {
  // Métodos básicos sempre presentes
  static async findAll(): Promise<User[]> {
    return User.findAll({ order: [["createdAt", "DESC"]] });
  }

  static async findById(id: number): Promise<User | null> {
    return User.findByPk(id);
  }

  static async create(data: UserCreationAttributes): Promise<User> {
    return User.create(data);
  }

  static async update(
    id: number,
    data: Partial<UserAttributes>
  ): Promise<User | null> {
    const user = await User.findByPk(id);
    if (!user) return null;
    return user.update(data);
  }

  static async delete(id: number): Promise<boolean> {
    const deleted = await User.destroy({ where: { id } });
    return deleted > 0;
  }

  // Métodos específicos do domínio
  static async findByEmail(email: string): Promise<User | null> {
    return User.findOne({ where: { email } });
  }

  static async findActive(): Promise<User[]> {
    return User.findAll({ where: { status: "active" } });
  }

  // Sempre inclua paginação para listas grandes
  static async findPaginated(page: number = 1, limit: number = 10) {
    const offset = (page - 1) * limit;
    const { rows, count } = await User.findAndCountAll({
      limit,
      offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      items: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  }
}
```

## 📝 Logging e Debugging

### ✅ Logs Efetivos

```typescript
import log from "encore.dev/log";

// ✅ Logs estruturados
log.info("User created", {
  userId: user.id,
  email: user.email,
  timestamp: new Date().toISOString(),
});

// ✅ Logs de erro com contexto
log.error("Failed to create user", {
  error: error.message,
  input: data,
  stack: error.stack,
});

// ✅ Logs de debug para desenvolvimento
log.debug("Database query executed", {
  query: "SELECT * FROM users",
  duration: "45ms",
  rowCount: 10,
});

// ✅ Logs de warning para situações suspeitas
log.warn("User login attempt with invalid email", {
  email: attempt.email,
  ip: request.ip,
  userAgent: request.userAgent,
});
```

### ❌ Logs a Evitar

```typescript
// ❌ Logs muito verbosos
log.info("Starting function");
log.info("Variable x is 5");
log.info("Ending function");

// ❌ Logs com informações sensíveis
log.info("User data", { password: user.password }); // NUNCA!

// ❌ Logs sem contexto
log.error("Error occurred"); // Qual erro? Onde?
```

## 🔒 Segurança

### ✅ Validação de Entrada

```typescript
// ✅ Validação robusta
export const createUser = api(
  { method: "POST", path: "/users" },
  async (data: CreateUserRequest): Promise<CreateUserResponse> => {
    // Validação de entrada
    if (!data.email?.trim()) {
      throw new Error("Email is required");
    }

    if (!data.password || data.password.length < 8) {
      throw new Error("Password must be at least 8 characters");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      throw new Error("Invalid email format");
    }

    // Sanitização
    const sanitizedData = {
      email: data.email.toLowerCase().trim(),
      name: data.name?.trim() || "",
    };

    // Verificar duplicatas
    const existingUser = await UserRepository.findByEmail(sanitizedData.email);
    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    // Criar usuário
    const user = await UserRepository.create(sanitizedData);

    // Resposta sem dados sensíveis
    return {
      id: user.id,
      email: user.email,
      name: user.name,
    };
  }
);
```

### 🔐 Dados Sensíveis

```typescript
// ✅ Nunca retorne senhas nas APIs
const userForResponse = {
  id: user.id,
  email: user.email,
  name: user.name,
  // password: user.password,  // NUNCA!
};

// ✅ Use .toJSON() com override se necessário
class User extends Model {
  toJSON() {
    const values = super.toJSON();
    delete values.password;
    delete values.secretKey;
    return values;
  }
}
```

## ⚡ Performance

### ✅ Consultas Eficientes

```typescript
// ✅ Use índices apropriados
@Column({
  type: DataType.STRING,
  unique: true,           // Cria índice automaticamente
})
declare email: string;

// ✅ Consultas com limit
static async findRecentUsers(limit: number = 10): Promise<User[]> {
  return User.findAll({
    limit,
    order: [["createdAt", "DESC"]],
  });
}

// ✅ Paginação sempre
static async findAllPaginated(page: number, limit: number) {
  return User.findAndCountAll({
    limit,
    offset: (page - 1) * limit,
    order: [["createdAt", "DESC"]],
  });
}

// ✅ Select específico quando necessário
static async findUserEmails(): Promise<string[]> {
  const users = await User.findAll({
    attributes: ["email"],  // Só busca email
  });
  return users.map(u => u.email);
}
```

### ❌ Evite

```typescript
// ❌ Buscar todos os registros
const allUsers = await User.findAll(); // Pode ser milhões!

// ❌ N+1 queries
for (const user of users) {
  const orders = await Order.findAll({ where: { userId: user.id } });
}

// ❌ Consultas desnecessárias em loops
users.forEach(async (user) => {
  await user.update({ lastSeen: new Date() });
});
```

## 🧪 Testes

### ✅ Estrutura de Teste

```typescript
describe("UserRepository", () => {
  beforeEach(async () => {
    // Setup limpo para cada teste
    await User.destroy({ where: {} });
  });

  describe("create", () => {
    it("should create user with valid data", async () => {
      const userData = {
        email: "test@example.com",
        name: "Test User",
      };

      const user = await UserRepository.create(userData);

      expect(user).toBeDefined();
      expect(user.email).toBe(userData.email);
      expect(user.name).toBe(userData.name);
      expect(user.id).toBeGreaterThan(0);
    });

    it("should throw error for duplicate email", async () => {
      const userData = { email: "test@example.com", name: "Test" };

      await UserRepository.create(userData);

      await expect(UserRepository.create(userData)).rejects.toThrow(
        "already exists"
      );
    });
  });
});
```

## 📊 Monitoramento

### ✅ Health Checks

```typescript
// ✅ Status endpoint robusto
export const status = api(
  { method: "GET", path: "/users/status" },
  async (): Promise<HealthStatus> => {
    const checks = {
      database: false,
      service: true,
    };

    try {
      // Verificar conexão com banco
      await User.findOne({ limit: 1 });
      checks.database = true;
    } catch (error) {
      log.error("Database health check failed", { error });
    }

    const overallStatus = Object.values(checks).every(Boolean)
      ? "healthy"
      : "unhealthy";

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      checks,
      version: process.env.APP_VERSION || "unknown",
    };
  }
);
```

## 📝 Documentação

### ✅ Comentários Úteis

```typescript
/**
 * Encontra usuários por critério de busca.
 *
 * @param query - Termo de busca (nome ou email)
 * @param limit - Máximo de resultados (padrão: 10)
 * @returns Lista de usuários que correspondem ao critério
 */
static async search(query: string, limit: number = 10): Promise<User[]> {
  return User.findAll({
    where: {
      [Op.or]: [
        { name: { [Op.like]: `%${query}%` } },
        { email: { [Op.like]: `%${query}%` } },
      ],
    },
    limit,
  });
}

// Interface bem documentada
interface CreateUserRequest {
  /** Email único do usuário (será validado) */
  email: string;

  /** Nome completo do usuário */
  name: string;

  /** Senha (mínimo 8 caracteres) */
  password: string;

  /** Configurações opcionais do usuário */
  preferences?: UserPreferences;
}
```

## 🔧 Configurações

### ✅ Variáveis de Ambiente

```typescript
// ✅ Configuração centralizada
const config = {
  database: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "1433"),
    name: process.env.DB_NAME || "encore_dev",
    user: process.env.DB_USER || "sa",
    password: process.env.DB_PASSWORD || "",
  },
  app: {
    port: parseInt(process.env.PORT || "3000"),
    environment: process.env.NODE_ENV || "development",
    logLevel: process.env.LOG_LEVEL || "info",
  },
};

// ✅ Validação de configuração na inicialização
if (!config.database.password) {
  throw new Error("DB_PASSWORD is required");
}
```

## 📋 Checklist de Code Review

### ✅ Antes de Fazer Commit

- [ ] Código segue padrões de nomenclatura
- [ ] Validações de entrada implementadas
- [ ] Logs apropriados adicionados
- [ ] Testes passando
- [ ] Documentação atualizada
- [ ] Sem dados sensíveis no código
- [ ] Performance considerada
- [ ] Error handling adequado

### ✅ Para Pull Requests

- [ ] Descrição clara das mudanças
- [ ] Testes para nova funcionalidade
- [ ] Backward compatibility mantida
- [ ] Database migrations se necessário
- [ ] Documentação da API atualizada

---

**💡 Lembre-se**: Boas práticas são diretrizes, não regras absolutas. Use o bom senso e adapte conforme necessário!
