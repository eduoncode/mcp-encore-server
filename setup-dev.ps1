#!/usr/bin/env pwsh

# Script para inicializar o ambiente de desenvolvimento
# Este script configura o ambiente MSSQL para o projeto MCP Encore Server

Write-Host "🚀 Iniciando configuração do ambiente MSSQL..." -ForegroundColor Green

# Verificar se Docker está instalado e rodando
Write-Host "📋 Verificando Docker..." -ForegroundColor Yellow
try {
    docker --version | Out-Null
    docker info | Out-Null
    Write-Host "✅ Docker está rodando" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker não está instalado ou não está rodando" -ForegroundColor Red
    Write-Host "Por favor, instale o Docker Desktop e inicie-o antes de continuar." -ForegroundColor Red
    exit 1
}

# Verificar se existe arquivo .env
if (-not (Test-Path ".env")) {
    Write-Host "📝 Criando arquivo .env..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "✅ Arquivo .env criado a partir de .env.example" -ForegroundColor Green
} else {
    Write-Host "✅ Arquivo .env já existe" -ForegroundColor Green
}

# Parar containers existentes se estiverem rodando
Write-Host "🛑 Parando containers existentes..." -ForegroundColor Yellow
docker-compose down 2>$null

# Iniciar os serviços
Write-Host "🔄 Iniciando serviços SQL Server..." -ForegroundColor Yellow
docker-compose up -d

# Aguardar SQL Server estar pronto
Write-Host "⏳ Aguardando SQL Server inicializar..." -ForegroundColor Yellow
$maxAttempts = 30
$attempt = 0

while ($true) {
    $attempt++
    Write-Host "   Tentativa $attempt/$maxAttempts..." -ForegroundColor Cyan

    $healthStatus = docker inspect --format='{{.State.Health.Status}}' mcp-encore-mssql 2>$null

    if ($healthStatus -eq "healthy") {
        Write-Host "✅ SQL Server está pronto!" -ForegroundColor Green
        break
    }

    if ($attempt -eq $maxAttempts) {
        Write-Host "❌ Timeout aguardando SQL Server" -ForegroundColor Red
        Write-Host "Verificar logs com: docker-compose logs mssql" -ForegroundColor Yellow
        exit 1
    }

    Start-Sleep -Seconds 2
}

# Verificar se o sqlcmd está disponível no contêiner
Write-Host "Verificando se o sqlcmd está disponível no contêiner..." -ForegroundColor Yellow
$cmdCheck = docker exec mcp-encore-mssql bash -c "command -v /opt/mssql-tools18/bin/sqlcmd" 2>$null
if (-not $cmdCheck) {
    Write-Host "❌ O comando sqlcmd não está disponível no contêiner mcp-encore-mssql" -ForegroundColor Red
    Write-Host "Por favor, verifique se a imagem do contêiner inclui o sqlcmd ou instale-o manualmente." -ForegroundColor Yellow
    exit 1
}

# Criar banco de dados encore_dev se não existir
Write-Host "🗄️ Verificando/criando banco de dados encore_dev..." -ForegroundColor Yellow
$createDbResult = docker exec mcp-encore-mssql /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "EncorePassword123!" -C -Q @"
IF NOT EXISTS(SELECT * FROM sys.databases WHERE name = 'encore_dev')
BEGIN
    CREATE DATABASE encore_dev;
    PRINT 'Banco de dados encore_dev criado com sucesso';
END
ELSE
BEGIN
    PRINT 'Banco de dados encore_dev já existe';
END
"@

if ($createDbResult -match "criado com sucesso") {
    Write-Host "✅ Banco de dados encore_dev criado!" -ForegroundColor Green
} elseif ($createDbResult -match "já existe") {
    Write-Host "✅ Banco de dados encore_dev já existe" -ForegroundColor Green
} else {
    Write-Host "❌ Erro ao criar banco de dados encore_dev" -ForegroundColor Red
    Write-Host "Detalhes: $createDbResult" -ForegroundColor Yellow
    Write-Host "Verificar logs com: docker-compose logs mssql" -ForegroundColor Yellow
    exit 1
}

# Verificar se as dependências npm estão instaladas
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Instalando dependências npm..." -ForegroundColor Yellow
    npm install
    Write-Host "✅ Dependências instaladas" -ForegroundColor Green
} else {
    Write-Host "✅ Dependências npm já instaladas" -ForegroundColor Green
}

# Executar testes para verificar conexão
Write-Host "🧪 Executando testes de conexão..." -ForegroundColor Yellow
try {
    npm test
    Write-Host "✅ Testes passaram - conexão com banco funcionando!" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Alguns testes falharam - verificar configuração" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Ambiente configurado com sucesso!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Acesso ao Adminer (Interface Web do Banco):" -ForegroundColor Cyan
Write-Host "   URL: http://localhost:8080" -ForegroundColor White
Write-Host "   Sistema: MS SQL (beta)" -ForegroundColor White
Write-Host "   Servidor: mssql" -ForegroundColor White
Write-Host "   Usuário: sa" -ForegroundColor White
Write-Host "   Senha: EncorePassword123!" -ForegroundColor White
Write-Host "   Database: encore_dev" -ForegroundColor White
Write-Host ""
Write-Host "🛠️ Comandos úteis:" -ForegroundColor Cyan
Write-Host "   Ver logs SQL Server: docker-compose logs -f mssql" -ForegroundColor White
Write-Host "   Parar serviços: docker-compose down" -ForegroundColor White
Write-Host "   Reiniciar serviços: docker-compose restart" -ForegroundColor White
Write-Host "   Executar app Encore: encore run" -ForegroundColor White
Write-Host ""
