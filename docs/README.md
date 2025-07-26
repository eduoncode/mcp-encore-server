# MCP Encore Server - Documentação

Servidor MCP (Model Context Protocol) com Encore.dev e Sequelize-TypeScript para SQL Server.

## 📚 Documentação

### 🚀 Essenciais

- [🏗️ **Setup & Desenvolvimento**](./DEVELOPER_GUIDE.md) - Configuração e primeiros passos
- [📝 **Modelos Sequelize**](./SEQUELIZE_MODELS.md) - **Importante!** Criar modelos e tabelas
- [⚡ **Referência Rápida**](./QUICK_REFERENCE.md) - Comandos e padrões

### 📖 Referências

- [🧩 **Templates**](./TEMPLATES.md) - Código pronto para usar
- [🎯 **Boas Práticas**](./BEST_PRACTICES.md) - Padrões do projeto
- [🏛️ **Arquitetura**](./ARCHITECTURE.md) - Visão geral do sistema

## ⚡ Início Rápido

```bash
npm install && docker-compose up -d && encore run
```

## 🎯 Para Novos Desenvolvedores

1. **Setup**: [Guia de Desenvolvimento](./DEVELOPER_GUIDE.md)
2. **Primeiro Modelo**: [Modelos Sequelize](./SEQUELIZE_MODELS.md)
3. **Templates**: [Código Pronto](./TEMPLATES.md)

### ⚠️ Pontos Críticos

- **SQL Server**: Usar `TEXT` ao invés de `JSON`
- **Schema**: Sempre `dbo` obrigatório
- **Validações**: Campos opcionais não podem ter `notEmpty: true`

---

**� Dica**: Comece pelo [Setup](./DEVELOPER_GUIDE.md), depois [Modelos](./SEQUELIZE_MODELS.md).

### 🧪 Testes e Deploy

- [🧪 **Guia de Testes**](./TESTING_GUIDE.md) - Como testar suas implementações
- [🚢 **Deploy e Produção**](./DEPLOYMENT.md) - Como fazer deploy do projeto

## 🌟 Highlights para Novos Desenvolvedores

### 🎯 Criação de Novos Modelos (Mais Importante!)

Se você precisa criar um novo modelo/tabela, comece com o [**Guia de Modelos Sequelize**](./SEQUELIZE_MODELS.md). Este é o processo mais complexo do projeto e requer atenção especial.

### 🏗️ Estrutura do Projeto

```tree
src/
├── database/           # Configuração central do banco
├── [service]/         # Cada serviço tem sua pasta
│   ├── encore.service.ts
│   ├── models/        # Modelos Sequelize
│   ├── routes/        # Endpoints da API
│   └── core/          # Lógica de negócio
```

### 🔄 Fluxo de Trabalho Típico

1. **Planejamento**: Defina o que você quer implementar
2. **Modelo**: Crie o modelo Sequelize (se necessário)
3. **Repository**: Implemente a lógica de dados
4. **Routes**: Crie os endpoints da API
5. **Teste**: Teste sua implementação
6. **Documentação**: Atualize a documentação

## 🚨 Pontos de Atenção

### ⚠️ SQL Server vs PostgreSQL/MySQL

Este projeto usa **SQL Server**, que tem algumas peculiaridades:

- Não existe tipo `JSON` nativo (use `TEXT`)
- Schema `dbo` é obrigatório
- Configurações de conexão específicas

### 🔧 Sequelize-TypeScript Complexidades

- Validações customizadas podem ser complicadas
- Getters/Setters para campos JSON requerem cuidado especial
- Inicialização de modelos deve seguir padrão específico

## 📞 Suporte

Quando tiver dúvidas:

1. 📖 Consulte esta documentação primeiro
2. 🔍 Veja exemplos nos modelos existentes (`Tool.ts`, `Resource.ts`)
3. 🧪 Teste suas mudanças antes de fazer commit
4. 📝 Atualize a documentação quando adicionar funcionalidades

---

**💡 Dica**: Mantenha esta documentação atualizada conforme você desenvolve. Futuras pessoas desenvolvedoras (incluindo você!) agradecerão!
