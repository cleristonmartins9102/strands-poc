/**
 * DataValidationHandlerV2 - Validates data using external policies from API
 */
import { getPolicyLoader } from '../services/PolicyLoader';
export class DataValidationHandlerV2 {
    name = 'DataValidatorV2';
    config = null;
    policyLoader = getPolicyLoader();
    fallbackConfig = {
        payment: {
            maxAmount: 1000000,
            minAmount: 0.01,
            supportedCurrencies: ['BRL', 'USD', 'EUR'],
            accountPattern: /^\d{4,10}$/,
            minDescriptionLength: 5
        },
        sql: {
            dangerousPatterns: [
                { pattern: 'drop\\s+table', message: 'DROP TABLE detectado' },
                { pattern: 'truncate', message: 'TRUNCATE detectado' },
                { pattern: 'delete\\s+from\\s+\\w+\\s*;', message: 'DELETE sem WHERE' }
            ],
            requireBackupForDestructive: true
        },
        delete: {
            requireConfirmation: true,
            requireIdentifier: true
        }
    };
    validationRules = {
        processPayment: this.validatePayment.bind(this),
        executeQuery: this.validateQuery.bind(this),
        deleteRecord: this.validateDelete.bind(this)
    };
    async beforeToolExecution(context) {
        await this.loadConfig();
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
                    validationTime: Date.now(),
                    policySource: 'external-api',
                    handlerVersion: 'v2'
                }
            };
        }
        return {
            status: 'approved',
            metadata: {
                validated: true,
                validator: tool.toolName,
                policySource: 'external-api'
            }
        };
    }
    async loadConfig() {
        if (this.config) {
            return;
        }
        try {
            const rawConfig = await this.policyLoader.loadPolicy('dataValidation', this.fallbackConfig);
            // Convert pattern strings to RegExp
            this.config = {
                ...rawConfig,
                payment: {
                    ...rawConfig.payment,
                    accountPattern: new RegExp(rawConfig.payment.accountPattern)
                }
            };
            console.log('✓ Loaded data validation policy from external API');
        }
        catch (error) {
            console.warn('⚠️  Using fallback data validation config:', error.message);
            this.config = this.fallbackConfig;
        }
    }
    validatePayment(input) {
        if (!this.config)
            return [];
        const errors = [];
        const { payment } = this.config;
        if (!input.amount || input.amount <= payment.minAmount) {
            errors.push({
                field: 'amount',
                message: `Valor deve ser maior que ${payment.minAmount}`,
                value: input.amount
            });
        }
        if (input.amount > payment.maxAmount) {
            errors.push({
                field: 'amount',
                message: `Valor excede limite de R$ ${payment.maxAmount.toLocaleString()}`,
                value: input.amount
            });
        }
        const account = input.recipientAccount || '';
        if (!payment.accountPattern.test(account)) {
            errors.push({
                field: 'recipientAccount',
                message: 'Formato de conta inválido (deve ter 4-10 dígitos)',
                value: account
            });
        }
        if (!payment.supportedCurrencies.includes(input.currency)) {
            errors.push({
                field: 'currency',
                message: `Moeda não suportada. Use: ${payment.supportedCurrencies.join(', ')}`,
                value: input.currency
            });
        }
        const description = input.description || '';
        if (description.length < payment.minDescriptionLength) {
            errors.push({
                field: 'description',
                message: `Descrição muito curta (mínimo ${payment.minDescriptionLength} caracteres)`,
                value: description
            });
        }
        return errors;
    }
    validateQuery(input) {
        if (!this.config)
            return [];
        const errors = [];
        const { sql } = this.config;
        const sqlQuery = (input.sql || '').toLowerCase();
        for (const { pattern, message } of sql.dangerousPatterns) {
            const regex = new RegExp(pattern, 'i');
            if (regex.test(sqlQuery)) {
                errors.push({
                    field: 'sql',
                    message: `Operação perigosa: ${message}`,
                    value: sqlQuery.substring(0, 100)
                });
            }
        }
        const isDestructive = /delete|drop|truncate/i.test(sqlQuery);
        if (isDestructive && sql.requireBackupForDestructive && !input.backupCreated) {
            errors.push({
                field: 'backupCreated',
                message: 'Backup obrigatório para operações destrutivas',
                value: input.backupCreated
            });
        }
        return errors;
    }
    validateDelete(input) {
        if (!this.config)
            return [];
        const errors = [];
        const { delete: deleteConfig } = this.config;
        if (deleteConfig.requireIdentifier && !input.id && !input.identifier) {
            errors.push({
                field: 'id',
                message: 'Identificador obrigatório para exclusão',
                value: undefined
            });
        }
        if (deleteConfig.requireConfirmation && !input.confirmDelete) {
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
🔒 VALIDAÇÃO FALHOU (Política Externa)

Erros encontrados:
${errors.map(e => `❌ ${e.field}: ${e.message}`).join('\n')}

⚠️ Operação BLOQUEADA por segurança
📡 Política carregada de: API Externa
    `.trim();
    }
    async reloadConfig() {
        this.config = null;
        this.policyLoader.clearCache('dataValidation');
        await this.loadConfig();
        console.log('✓ Data validation policy reloaded');
    }
}
//# sourceMappingURL=DataValidationHandlerV2.js.map