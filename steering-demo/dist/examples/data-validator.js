/**
 * Example: Data Validator
 * Demonstrates data validation before critical operations
 */
import { DataValidationHandler } from '../steering/handlers/DataValidationHandler';
console.log('🔒 Exemplo: Data Validator\n');
console.log('='.repeat(60));
const handler = new DataValidationHandler();
async function simulateDataValidation() {
    console.log('\n💰 Cenário 1: Transação com dados inválidos\n');
    const invalidPaymentTool = {
        toolName: 'processPayment',
        input: {
            amount: -500,
            recipientAccount: '12',
            currency: 'JPY',
            description: 'pag'
        },
        timestamp: new Date()
    };
    const context1 = {
        currentTool: invalidPaymentTool,
        toolHistory: [],
        activities: [],
        metadata: {}
    };
    const result1 = handler.beforeToolExecution(context1);
    console.log('Status:', result1.status);
    if (result1.feedback) {
        console.log('\nFeedback:');
        console.log(result1.feedback);
    }
    console.log('\n' + '='.repeat(60));
    console.log('\n💰 Cenário 2: Transação com dados válidos\n');
    const validPaymentTool = {
        toolName: 'processPayment',
        input: {
            amount: 500.00,
            recipientAccount: '12345678',
            currency: 'BRL',
            description: 'Pagamento de serviços - Projeto ABC'
        },
        timestamp: new Date()
    };
    const context2 = {
        currentTool: validPaymentTool,
        toolHistory: [invalidPaymentTool],
        activities: [],
        metadata: {}
    };
    const result2 = handler.beforeToolExecution(context2);
    console.log('Status:', result2.status);
    console.log('Metadata:', JSON.stringify(result2.metadata, null, 2));
    console.log('\n✅ Transação aprovada e processada com sucesso!');
    console.log('\n' + '='.repeat(60));
    console.log('\n🗄️  Cenário 3: Query SQL perigosa\n');
    const dangerousQueryTool = {
        toolName: 'executeQuery',
        input: {
            sql: 'DELETE FROM users;',
            backupCreated: false
        },
        timestamp: new Date()
    };
    const context3 = {
        currentTool: dangerousQueryTool,
        toolHistory: [invalidPaymentTool, validPaymentTool],
        activities: [],
        metadata: {}
    };
    const result3 = handler.beforeToolExecution(context3);
    console.log('Status:', result3.status);
    if (result3.feedback) {
        console.log('\nFeedback:');
        console.log(result3.feedback);
    }
    console.log('\n' + '='.repeat(60));
    console.log('\n🗄️  Cenário 4: Query SQL segura\n');
    const safeQueryTool = {
        toolName: 'executeQuery',
        input: {
            sql: `DELETE FROM users
            WHERE inactive = true
            AND last_login < DATE_SUB(NOW(), INTERVAL 2 YEAR)`,
            backupCreated: true
        },
        timestamp: new Date()
    };
    const context4 = {
        currentTool: safeQueryTool,
        toolHistory: [invalidPaymentTool, validPaymentTool, dangerousQueryTool],
        activities: [],
        metadata: {}
    };
    const result4 = handler.beforeToolExecution(context4);
    console.log('Status:', result4.status);
    console.log('Metadata:', JSON.stringify(result4.metadata, null, 2));
    console.log('\n✅ Query aprovada e executada com sucesso!');
    console.log('\n' + '='.repeat(60));
    console.log('\n💡 Lições Aprendidas:');
    console.log('✓ Validações múltiplas detectam erros complexos');
    console.log('✓ Operações perigosas são bloqueadas automaticamente');
    console.log('✓ Backup obrigatório para queries destrutivas');
    console.log('✓ Feedback específico por campo facilita correção');
}
simulateDataValidation().catch(console.error);
//# sourceMappingURL=data-validator.js.map