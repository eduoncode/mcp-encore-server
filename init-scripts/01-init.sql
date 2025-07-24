-- Script de inicialização do banco de dados
-- Este arquivo será executado automaticamente quando o container PostgreSQL for criado

-- Criar um schema de exemplo
CREATE SCHEMA IF NOT EXISTS mcp_schema;

-- Criar uma tabela de exemplo
CREATE TABLE IF NOT EXISTS mcp_schema.users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserir alguns dados de exemplo
INSERT INTO mcp_schema.users (name, email) VALUES 
    ('João Silva', 'joao@example.com'),
    ('Maria Santos', 'maria@example.com')
ON CONFLICT (email) DO NOTHING;

-- Criar índices
CREATE INDEX IF NOT EXISTS idx_users_email ON mcp_schema.users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON mcp_schema.users(created_at);

-- Log de inicialização
DO $$
BEGIN
    RAISE NOTICE 'Banco de dados inicializado com sucesso!';
END$$;
