-- Migração para criar a tabela tools no schema dbo (padrão do SQL Server)
-- Arquivo: 001_create_tools_table_dbo.up.sql

USE [encore_dev]
GO

-- Criar a tabela tools no schema dbo (padrão)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='tools' AND xtype='U')
BEGIN
    CREATE TABLE [dbo].[tools] (
        [id] INT IDENTITY(1,1) NOT NULL,
        [name] NVARCHAR(255) NOT NULL,
        [description] NTEXT NOT NULL,
        [input_schema] NVARCHAR(MAX) NOT NULL,
        [implementation_path] NVARCHAR(500) NOT NULL,
        [annotations] NVARCHAR(MAX) NULL,
        [created_at] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [updated_at] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        
        CONSTRAINT [PK_tools] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [UK_tools_name] UNIQUE ([name])
    )
    
    -- Verificar se as colunas JSON são válidas (SQL Server 2016+)
    IF SERVERPROPERTY('ProductMajorVersion') >= 13
    BEGIN
        ALTER TABLE [dbo].[tools] 
        ADD CONSTRAINT [CK_tools_input_schema_json] CHECK (ISJSON([input_schema]) = 1)
        
        ALTER TABLE [dbo].[tools] 
        ADD CONSTRAINT [CK_tools_annotations_json] CHECK ([annotations] IS NULL OR ISJSON([annotations]) = 1)
    END
    
    PRINT 'Tabela tools criada com sucesso no schema dbo!'
END
ELSE
BEGIN
    PRINT 'Tabela tools já existe no schema dbo!'
END
GO

-- Criar trigger para atualizar updated_at automaticamente
IF NOT EXISTS (SELECT * FROM sys.triggers WHERE name = 'tr_tools_updated_at')
BEGIN
    EXEC('
    CREATE TRIGGER [dbo].[tr_tools_updated_at]
    ON [dbo].[tools]
    AFTER UPDATE
    AS
    BEGIN
        SET NOCOUNT ON;
        
        UPDATE [dbo].[tools]
        SET [updated_at] = GETUTCDATE()
        FROM [dbo].[tools] t
        INNER JOIN inserted i ON t.[id] = i.[id]
    END
    ')
    
    PRINT 'Trigger tr_tools_updated_at criado com sucesso!'
END
ELSE
BEGIN
    PRINT 'Trigger tr_tools_updated_at já existe!'
END
GO

PRINT 'Migração 001_create_tools_table_dbo.up.sql executada com sucesso!'
