-- Criar uma tabela de exemplo (SQL Server)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users' AND schema_id = SCHEMA_ID('mcp_schema'))
BEGIN
    CREATE TABLE mcp_schema.users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
    );
END

-- Inserir alguns dados de exemplo (SQL Server)
IF NOT EXISTS (SELECT 1 FROM mcp_schema.users WHERE email = 'joao@example.com')
BEGIN
    INSERT INTO mcp_schema.users (name, email) VALUES ('João Silva', 'joao@example.com');
END

IF NOT EXISTS (SELECT 1 FROM mcp_schema.users WHERE email = 'maria@example.com')
BEGIN
    INSERT INTO mcp_schema.users (name, email) VALUES ('Maria Santos', 'maria@example.com');
END

-- Criar índices (SQL Server)
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_users_email' AND object_id = OBJECT_ID('mcp_schema.users'))
BEGIN
    CREATE INDEX idx_users_email ON mcp_schema.users(email);
END

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_users_created_at' AND object_id = OBJECT_ID('mcp_schema.users'))
BEGIN
    CREATE INDEX idx_users_created_at ON mcp_schema.users(created_at);
END
