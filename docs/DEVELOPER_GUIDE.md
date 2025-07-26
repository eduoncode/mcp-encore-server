# 🚀 Setup & Desenvolvimento

## ⚡ Início Rápido

### Pré-requisitos

- Node.js 18+
- Docker & Docker Compose
- Git

### Configuração

```bash
# Clonar e instalar
git clone [repo] && cd mcp-encore-server
npm install

# Configurar ambiente
cp .env.example .env

# Subir banco e executar
docker-compose up -d
encore run
```

## 🏗️ Estrutura

```tree
src/[service]/
├── encore.service.ts       # Configuração Encore
├── models/                 # Modelos Sequelize
├── routes/                 # Endpoints API
└── core/                   # Lógica de negócio
```

## 🗄️ Banco de Dados

### Configuração (.env)

```env
DB_HOST=localhost
DB_PORT=1433
DB_NAME=encore_dev
DB_USER=sa
DB_PASSWORD=EncorePassword123!
DATABASE_TRUST_SERVER_CERT=true
```

### Comandos

```bash
# Subir banco
docker-compose up -d

# Conectar via CLI
docker exec -it [container] sqlcmd -S localhost -U sa -P [password]
```

## 🛠️ Desenvolvimento

### Comandos Essenciais

```bash
encore run                  # Executar app
encore run --watch         # Com hot reload
encore daemon             # Interface web
npm test                   # Testes
```

### Fluxo de Trabalho

1. **Modelo** → Criar/modificar Sequelize model
2. **Repository** → Implementar lógica de dados
3. **Routes** → Criar endpoints API
4. **Teste** → Validar implementação

## 🚨 Troubleshooting

### Erro: "Cannot find data type json"

**Solução**: Use `DataType.TEXT` ao invés de `DataType.JSON`

### Erro: Validação falha em campos opcionais

**Solução**: Remova `notEmpty: true` de campos `@AllowNull(true)`

### Modelo não registra
