#!/bin/bash

# Script para inicializar o ambiente de desenvolvimento
# Este script configura o ambiente MSSQL para o projeto MCP Encore Server

echo -e "\e[32m🚀 Iniciando configuração do ambiente MSSQL...\e[0m"

# Verificar se Docker está instalado e rodando
echo -e "\e[33m📋 Verificando Docker...\e[0m"
if ! command -v docker &> /dev/null || ! docker info &> /dev/null; then
  echo -e "\e[31m❌ Docker não está instalado ou não está rodando\e[0m"
  echo -e "\e[31mPor favor, instale o Docker Desktop e inicie-o antes de continuar.\e[0m"
  exit 1
else
  echo -e "\e[32m✅ Docker está rodando\e[0m"
fi

# Verificar se existe arquivo .env
if [ ! -f ".env" ]; then
  echo -e "\e[33m📝 Criando arquivo .env...\e[0m"
  cp .env.example .env
  echo -e "\e[32m✅ Arquivo .env criado a partir de .env.example\e[0m"
else
  echo -e "\e[32m✅ Arquivo .env já existe\e[0m"
fi

# Parar containers existentes se estiverem rodando
echo -e "\e[33m🛑 Parando containers existentes...\e[0m"
docker compose down &> /dev/null

# Remover volumes antigos se existirem (opcional - descomente se necessário)
# echo -e "\e[33m🗑️ Removendo volumes antigos...\e[0m"
# docker volume rm mcp-encore-server_mssql_data &> /dev/null

# Iniciar os serviços
echo -e "\e[33m🔄 Iniciando serviços SQL Server...\e[0m"
docker compose up -d

# Aguardar SQL Server estar pronto
echo -e "\e[33m⏳ Aguardando SQL Server inicializar...\e[0m"
max_attempts=30
attempt=0

while true; do
  attempt=$((attempt + 1))
  echo -e "\e[36m   Tentativa $attempt/$max_attempts...\e[0m"
  
  health_status=$(docker inspect --format='{{.State.Health.Status}}' mcp-encore-mssql 2>/dev/null)
  
  if [ "$health_status" == "healthy" ]; then
    echo -e "\e[32m✅ SQL Server está pronto!\e[0m"
    break
  fi
  
  if [ "$attempt" -eq "$max_attempts" ]; then
    echo -e "\e[31m❌ Timeout aguardando SQL Server\e[0m"
    echo -e "\e[33mVerificar logs com: docker compose logs mssql\e[0m"
    exit 1
  fi
  
  sleep 2
done

# Verificar se o sqlcmd está disponível no contêiner
if ! docker exec mcp-encore-mssql bash -c "command -v /opt/mssql-tools18/bin/sqlcmd" &> /dev/null; then
  echo -e "\e[31m❌ O comando sqlcmd não está disponível no contêiner mcp-encore-mssql\e[0m"
  echo -e "\e[33mPor favor, verifique se a imagem do contêiner inclui o sqlcmd ou instale-o manualmente.\e[0m"
  exit 1
fi

# Criar banco de dados encore_dev se não existir
echo -e "\e[33m🗄️ Verificando/criando banco de dados encore_dev...\e[0m"
create_db_result=$(docker exec mcp-encore-mssql /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "EncorePassword123!" -C -Q "
IF NOT EXISTS(SELECT * FROM sys.databases WHERE name = 'encore_dev')
BEGIN
    CREATE DATABASE encore_dev;
    PRINT 'Banco de dados encore_dev criado com sucesso';
END
ELSE
BEGIN
    PRINT 'Banco de dados encore_dev já existe';
END
" 2>&1)

if echo "$create_db_result" | grep -q "criado com sucesso"; then
    echo -e "\e[32m✅ Banco de dados encore_dev criado!\e[0m"
elif echo "$create_db_result" | grep -q "já existe"; then
    echo -e "\e[32m✅ Banco de dados encore_dev já existe\e[0m"
else
    echo -e "\e[31m❌ Erro ao criar banco de dados encore_dev\e[0m"
    echo -e "\e[33mDetalhes: $create_db_result\e[0m"
    echo -e "\e[33mVerificar logs com: docker compose logs mssql\e[0m"
    exit 1
fi

# Verificar se as dependências npm estão instaladas
if [ ! -d "node_modules" ]; then
  echo -e "\e[33m📦 Instalando dependências npm...\e[0m"
  npm install
  echo -e "\e[32m✅ Dependências instaladas\e[0m"
else
  echo -e "\e[32m✅ Dependências npm já instaladas\e[0m"
fi

# Executar testes para verificar conexão
echo -e "\e[33m🧪 Executando testes de conexão...\e[0m"
if npm test; then
  echo -e "\e[32m✅ Testes passaram - conexão com banco funcionando!\e[0m"
else
  echo -e "\e[33m⚠️ Alguns testes falharam - verificar configuração\e[0m"
fi

echo ""
echo -e "\e[32m🎉 Ambiente configurado com sucesso!\e[0m"
echo ""
echo -e "\e[36m📊 Acesso ao Adminer (Interface Web do Banco):\e[0m"
echo -e "\e[37m   URL: http://localhost:8080\e[0m"
echo -e "\e[37m   Sistema: MS SQL (beta)\e[0m"
echo -e "\e[37m   Servidor: mssql\e[0m"
echo -e "\e[37m   Usuário: sa\e[0m"
echo -e "\e[37m   Senha: EncorePassword123!\e[0m"
echo -e "\e[37m   Database: encore_dev\e[0m"
echo ""
echo -e "\e[36m🛠️ Comandos úteis:\e[0m"
echo -e "\e[37m   Ver logs SQL Server: \e[35mdocker compose logs -f mssql\e[35m\e[0m"
echo -e "\e[37m   Parar serviços: \e[35mdocker compose down\e[35m\e[0m"
echo -e "\e[37m   Reiniciar serviços: \e[35mdocker compose restart\e[35m\e[0m"
echo -e "\e[37m   Executar app Encore: \e[35mencore run\e[35m\e[0m"
