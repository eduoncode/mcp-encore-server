# ⚡ Referência Rápida

## 🚀 Comandos Principais

```bash
# Ambiente
npm install
npm run dev
npm run build

# Docker
docker-compose up -d
docker-compose down

# Database
npm run db:migrate
npm run db:seed

# Testes
npm test
npm run test:watch
```

## 📂 Estrutura Essencial

```tree
src/
├── [service]/
│   ├── encore.service.ts    # Configuração do serviço
│   ├── models/             # Modelos Sequelize
│   ├── routes/             # Endpoints API
│   └── core/               # Lógica de negócio
```

## 🔧 Comandos Encore

```bash
encore run                  # Executar ambiente desenvolvimento
encore test                # Executar testes
encore gen client           # Gerar cliente TypeScript
encore db shell             # Acessar shell do banco
```

## 📝 Templates Rápidos

### Novo Endpoint

```typescript
// src/[service]/routes/[endpoint].ts
import { api } from "encore.dev/api";

interface Request {
  id: number;
}
interface Response {
  data: any;
}

export const endpoint = api(
  { method: "GET", path: "/path/:id" },
  async ({ id }: Request): Promise<Response> => {
    return { data: {} };
  }
);
```

### Novo Modelo

```typescript
@Table({ tableName: "table_name", schema: "dbo" })
export class Model extends Model<Attributes, CreationAttributes> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: number;

  public static async initializeModel(sequelize: any): Promise<void> {
    // Implementação obrigatória
  }
}
```

## 🐛 Debug Rápido

```typescript
import log from "encore.dev/log";

// Logging
log.info("Mensagem", { data });
log.error("Erro", error);

// Banco de dados
console.log("SQL Query:", query);
```

## 🔍 Checklist Deploy

- [ ] `encore.app` configurado
- [ ] Variáveis de ambiente definidas
- [ ] Migrations executadas
- [ ] Testes passando
- [ ] Build sem erros
