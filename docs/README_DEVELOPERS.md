# 🎯 README para Desenvolvedores

## Start Here - Guia Rápido de Desenvolvimento

### 📚 Documentação Disponível

| Arquivo              | Propósito                           | Quando Usar                                  |
| -------------------- | ----------------------------------- | -------------------------------------------- |
| `DEVELOPER_GUIDE.md` | Documentação completa e detalhada   | Primeira leitura, conceitos, troubleshooting |
| `QUICK_REFERENCE.md` | Referência rápida e exemplos        | Desenvolvimento diário, consultas            |
| `TEMPLATES.md`       | Templates prontos para copiar/colar | Criando novos serviços                       |
| `README.md` (este)   | Visão geral e primeiros passos      | Começando no projeto                         |

---

## 🚀 Começando (5 minutos)

### 1. Setup Inicial

```bash
# Clonar e instalar
git clone <repo-url>
cd mcp-encore-server
npm install

# Iniciar banco de dados
npm run docker:up

# Verificar se está funcionando
npm run docker:logs
```

### 2. Testar API Existente

```bash
# Exemplo: Criar uma ferramenta
curl -X POST http://localhost:4000/tool \
  -H "Content-Type: application/json" \
  -d '{
    "name": "test-tool",
    "description": "Tool for testing",
    "inputSchema": {
      "type": "object",
      "properties": {
        "input": {"type": "string"}
      },
      "required": ["input"]
    },
    "implementationPath": "/test/path"
  }'
```

### 3. Acessar Banco de Dados

- URL: http://localhost:8080 (Adminer)
- Server: `mssql`
- User: `sa`
- Password: `EncorePassword123!`
- Database: `encore_dev`

---

## 🛠️ Criando um Novo Modelo (Método Rápido)

### Para desenvolvedores experientes

```bash
# 1. Copiar template
cp TEMPLATES.md new-service-template.md

# 2. Substituir placeholders:
# [Model] → SeuModelo
# [model] → seuModelo
# [models] → seuModelos
# [service-name] → seu-servico

# 3. Criar estrutura
mkdir -p src/seu-servico/{models,core,routes}

# 4. Implementar arquivos seguindo o template

# 5. Registrar em config.ts e Database.ts
```

### Para desenvolvedores iniciantes

👉 **Leia primeiro**: `DEVELOPER_GUIDE.md` seção "Guia Completo: Criando Novos Modelos"

---

## 🎯 Padrões Críticos

### ⚠️ ATENÇÃO: SQL Server Specifics

```typescript
// ❌ NÃO FAZER (não funciona no SQL Server)
type: DataType.JSON

// ✅ FAZER (funciona no SQL Server)
type: DataType.TEXT,
get() {
  const raw = this.getDataValue("field");
  return raw ? JSON.parse(raw) : null;
},
set(value: any) {
  this.setDataValue("field", value ? JSON.stringify(value) : null);
}
```

### ✅ Checklist Obrigatório para Novos Modelos

- [ ] Método `initializeModel()` implementado
- [ ] Modelo registrado em `src/database/config.ts`
- [ ] Modelo registrado em `src/database/core/Database.ts`
- [ ] Tipos corretos para SQL Server utilizados
- [ ] Validações apropriadas implementadas
- [ ] Repository com métodos CRUD criado
- [ ] Testes básicos funcionando

---

## 🐛 Problemas Comuns (Soluções Rápidas)

### "Model is not registered"

```bash
# Verificar se foi adicionado em config.ts
grep -r "YourModel" src/database/config.ts

# Se não estiver, adicionar as linhas necessárias
```

### "Cannot find data type json"

```typescript
// Trocar DataType.JSON por DataType.TEXT
// Ver exemplos em QUICK_REFERENCE.md
```

### Banco não conecta

```bash
# Resetar banco
npm run docker:down
npm run docker:up

# Verificar logs
npm run docker:logs
```

### Validação falhando

```typescript
// Para campos opcionais, remover notEmpty
validate: {
  // notEmpty: true,  // ← Remover esta linha
  len: [0, 500]; // ← Permitir comprimento 0
}
```

---

## 📖 Arquitetura do Projeto

```tree
src/
├── database/           # 🔄 Gerenciamento de DB
│   ├── config.ts      # ⚠️ Registrar novos modelos aqui
│   └── core/
│       └── Database.ts # ⚠️ E aqui também
├── tools/             # 🔧 Serviço de ferramentas (exemplo)
├── resources/         # 📦 Serviço de recursos (exemplo)
├── mcp/              # 🌐 Protocolo MCP
└── [novo-servico]/   # 🆕 Seus novos serviços aqui
    ├── models/       # 📊 Modelos Sequelize
    ├── core/         # 🏗️ Repositories e lógica
    └── routes/       # 🛣️ Endpoints da API
```

---

## 💡 Dicas de Produtividade

### 1. Use os Templates

- Copie de `TEMPLATES.md` ao invés de escrever do zero
- Use find/replace para substituir placeholders

### 2. Consulte QUICK_REFERENCE.md

- Tipos de dados SQL Server
- Validações comuns
- Queries frequentes

### 3. Debug com Logs

```typescript
// Sempre use log do Encore
import log from "encore.dev/log";
log.info("Debug info", { data: someData });

// Evite console.log
```

### 4. Testes Unitários

```bash
# Rodar testes
npm test

# Testes específicos
npm test src/users/models/User.test.ts
```

---

## 🆘 Onde Buscar Ajuda

| Problema                | Onde Procurar        |
| ----------------------- | -------------------- |
| Conceitos e arquitetura | `DEVELOPER_GUIDE.md` |
| Sintaxe e referências   | `QUICK_REFERENCE.md` |
| Criar novo serviço      | `TEMPLATES.md`       |
| Setup e configuração    | Este arquivo         |

---

**Lembre-se**: A complexidade maior está na configuração inicial do Sequelize-TypeScript com SQL Server. Uma vez que você entende o padrão (especialmente o método `initializeModel`), fica muito mais simples!

Boa codificação! 🚀
