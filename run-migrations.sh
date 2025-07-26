#!/bin/bash

# Script para executar migrações manualmente no SQL Server

echo "🗄️ Executando migrações no banco de dados SQL Server..."

# Verificar se o contêiner está rodando
if ! docker ps | grep -q "mcp-encore-mssql"; then
    echo "❌ Contêiner SQL Server não está rodando. Execute 'docker compose up -d' primeiro."
    exit 1
fi

# Executar a migração para criar a tabela tools no schema dbo
echo "📝 Executando migração: 001_create_tools_table_dbo.up.sql"
docker exec mcp-encore-mssql /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "EncorePassword123!" -C -i /tmp/001_create_tools_table_dbo.up.sql 2>&1

if [ $? -eq 0 ]; then
    echo "✅ Migração executada com sucesso!"
else
    echo "❌ Erro ao executar migração"
    exit 1
fi

echo "🎉 Todas as migrações foram executadas!"
