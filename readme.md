# MCP Encore Server

Um servidor MCP (Model Context Protocol) construído com Encore.dev e Sequelize-TypeScript.

## 🚀 Início Rápido

```bash
# Instalar dependências
npm install

# Configurar ambiente
cp .env.example .env

# Subir banco de dados
docker-compose up -d

# Executar aplicação
encore run
```

## 📚 Documentação Completa

### Para Desenvolvedores

Toda a documentação detalhada está localizada na pasta `docs/`:

- **[📖 Documentação Principal](./docs/README.md)** - Índice completo da documentação
- **[🏗️ Guia de Desenvolvimento](./docs/DEVELOPER_GUIDE.md)** - Setup e configuração do ambiente
- **[📝 Modelos Sequelize](./docs/SEQUELIZE_MODELS.md)** - **Guia mais importante!** Como criar novos modelos e tabelas
- **[⚡ Referência Rápida](./docs/QUICK_REFERENCE.md)** - Comandos e padrões do dia a dia

### Arquivos de Configuração

- **[🧩 Templates](./docs/TEMPLATES.md)** - Templates de código prontos para usar
- **[🎯 Boas Práticas](./docs/BEST_PRACTICES.md)** - Padrões e convenções do projeto

## ⚙️ Comandos Úteis

```bash
# Gerar Swagger/OpenAPI
encore gen client --lang=openapi --output=swagger.yaml

# Executar com hot reload
encore run --watch

# Ver documentação interativa
encore daemon
```

## 🔧 Tecnologias Principais

- **[Encore.dev](https://encore.dev)** - Framework para microserviços TypeScript
- **[Sequelize-TypeScript](https://sequelize.org/docs/v6/other-topics/typescript/)** - ORM para SQL Server
- **[Model Context Protocol](https://modelcontextprotocol.io/)** - Protocolo para comunicação com modelos AI

## 📞 Suporte

Para dúvidas sobre desenvolvimento, consulte a [documentação completa](./docs/README.md) na pasta `docs/`.

---

**💡 Novo no projeto?** Comece pelo [Guia de Desenvolvimento](./docs/DEVELOPER_GUIDE.md)!
