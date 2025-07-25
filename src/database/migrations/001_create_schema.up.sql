-- Criar schema se nao existir (SQL Server)
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'mcp_schema')
BEGIN
    EXEC('CREATE SCHEMA mcp_schema')
END
