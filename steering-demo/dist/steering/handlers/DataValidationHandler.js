/**
 * DataValidationHandler - Validates critical data before operations
 */
export class DataValidationHandler {
    name = 'DataValidator';
    validationRules = {
        processPayment: this.validatePayment.bind(this),
        executeQuery: this.validateQuery.bind(this),
        deleteRecord: this.validateDelete.bind(this)
    };
    beforeToolExecution(context) {
        const tool = context.currentTool;
        if (!tool) {
            return { status: 'approved' };
        }
        const validator = this.validationRules[tool.toolName];
        if (!validator) {
            return { status: 'approved' };
        }
        const errors = validator(tool.input);
        if (errors.length > 0) {
            return {
                status: 'reject',
                feedback: this.buildValidationFeedback(errors),
                metadata: {
                    errors,
                    validationTime: Date.now()
                }
            };
        }
        return {
            status: 'approved',
            metadata: {
                validated: true,
                validator: tool.toolName
            }
        };
    }
    validatePayment(input) {
        const errors = [];
        if (!input.amount || input.amount <= 0) {
            errors.push({
                field: 'amount',
                message: 'Valor deve ser maior que zero',
                value: input.amount
            });
        }
        if (input.amount > 1000000) {
            errors.push({
                field: 'amount',
                message: 'Valor excede limite de R$ 1.000.000',
                value: input.amount
            });
        }
        const account = input.recipientAccount || '';
        if (!/^\d{4,10}$/.test(account)) {
            errors.push({
                field: 'recipientAccount',
                message: 'Formato de conta inválido (deve ter 4-10 dígitos)',
                value: account
            });
        }
        const validCurrencies = ['BRL', 'USD', 'EUR'];
        if (!validCurrencies.includes(input.currency)) {
            errors.push({
                field: 'currency',
                message: `Moeda não suportada. Use: ${validCurrencies.join(', ')}`,
                value: input.currency
            });
        }
        const description = input.description || '';
        if (description.length < 5) {
            errors.push({
                field: 'description',
                message: 'Descrição muito curta (mínimo 5 caracteres)',
                value: description
            });
        }
        return errors;
    }
    validateQuery(input) {
        const errors = [];
        const sql = (input.sql || '').toLowerCase();
        const dangerousPatterns = [
            { pattern: /drop\s+table/i, message: 'DROP TABLE detectado' },
            { pattern: /truncate/i, message: 'TRUNCATE detectado' },
            { pattern: /delete\s+from\s+\w+\s*;/i, message: 'DELETE sem WHERE' },
            { pattern: /update\s+\w+\s+set\s+.*\s*;/i, message: 'UPDATE sem WHERE' }
        ];
        for (const { pattern, message } of dangerousPatterns) {
            if (pattern.test(sql)) {
                errors.push({
                    field: 'sql',
                    message: `Operação perigosa: ${message}`,
                    value: sql.substring(0, 100)
                });
            }
        }
        const isDestructive = /delete|drop|truncate/i.test(sql);
        if (isDestructive && !input.backupCreated) {
            errors.push({
                field: 'backupCreated',
                message: 'Backup obrigatório para operações destrutivas',
                value: input.backupCreated
            });
        }
        return errors;
    }
    validateDelete(input) {
        const errors = [];
        if (!input.id && !input.identifier) {
            errors.push({
                field: 'id',
                message: 'Identificador obrigatório para exclusão',
                value: undefined
            });
        }
        if (!input.confirmDelete) {
            errors.push({
                field: 'confirmDelete',
                message: 'Confirmação obrigatória para exclusão',
                value: input.confirmDelete
            });
        }
        return errors;
    }
    buildValidationFeedback(errors) {
        return `
🔒 VALIDAÇÃO FALHOU

Erros encontrados:
${errors.map(e => `❌ ${e.field}: ${e.message}`).join('\n')}

⚠️ Operação BLOQUEADA por segurança
    `.trim();
    }
}
//# sourceMappingURL=DataValidationHandler.js.map