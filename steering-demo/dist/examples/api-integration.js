/**
 * API Integration Example
 * Demonstrates handlers using external policies from API
 */
import { ToneCheckHandlerV2 } from '../steering/handlers/ToneCheckHandlerV2';
import { DataValidationHandlerV2 } from '../steering/handlers/DataValidationHandlerV2';
import { getPolicyLoader } from '../steering/services/PolicyLoader';
console.log('🌐 API Integration Example\n');
console.log('='.repeat(60));
console.log('⚠️  IMPORTANTE: Certifique-se de que o Policy API está rodando!');
console.log('Execute em outro terminal: npm run api:start');
console.log('='.repeat(60));
async function checkAPIHealth() {
    const policyLoader = getPolicyLoader();
    const healthy = await policyLoader.healthCheck();
    if (!healthy) {
        console.log('\n❌ Policy API não está disponível!');
        console.log('Execute em outro terminal: npm run api:start\n');
        process.exit(1);
    }
    console.log('\n✅ Policy API está online!\n');
}
async function testToneCheckWithExternalPolicy() {
    console.log('📧 Teste 1: Tone Check com Política Externa\n');
    const handler = new ToneCheckHandlerV2();
    // Test with bad tone
    const badEmailTool = {
        toolName: 'sendEmail',
        input: {
            to: 'suporte@empresa.com',
            subject: 'PROBLEMA URGENTE',
            message: 'Estou MUITO frustrado e irritado! Isso é ridículo e absurdo! NINGUÉM me ajuda!'
        },
        timestamp: new Date()
    };
    const context1 = {
        currentTool: badEmailTool,
        toolHistory: [],
        activities: [],
        metadata: {}
    };
    console.log('Testando mensagem com tom inadequado...');
    const result1 = await handler.beforeToolExecution(context1);
    console.log(`\nStatus: ${result1.status}`);
    if (result1.feedback) {
        console.log('\nFeedback:');
        console.log(result1.feedback);
    }
    console.log('\nMetadata:', JSON.stringify(result1.metadata, null, 2));
    // Test with good tone
    console.log('\n' + '='.repeat(60));
    console.log('Testando mensagem com tom adequado...\n');
    const goodEmailTool = {
        toolName: 'sendEmail',
        input: {
            to: 'suporte@empresa.com',
            subject: 'Acompanhamento de Solicitação',
            message: 'Prezada equipe, gostaria de acompanhar o status da minha solicitação.'
        },
        timestamp: new Date()
    };
    const context2 = {
        currentTool: goodEmailTool,
        toolHistory: [badEmailTool],
        activities: [],
        metadata: {}
    };
    const result2 = await handler.beforeToolExecution(context2);
    console.log(`Status: ${result2.status}`);
    console.log('Metadata:', JSON.stringify(result2.metadata, null, 2));
}
async function testDataValidationWithExternalPolicy() {
    console.log('\n\n' + '='.repeat(60));
    console.log('💳 Teste 2: Data Validation com Política Externa\n');
    const handler = new DataValidationHandlerV2();
    // Test invalid payment
    const invalidPaymentTool = {
        toolName: 'processPayment',
        input: {
            amount: 2000000, // Exceeds limit from API
            recipientAccount: '123', // Too short
            currency: 'JPY', // Not in supported list from API
            description: 'Pay' // Too short
        },
        timestamp: new Date()
    };
    const context1 = {
        currentTool: invalidPaymentTool,
        toolHistory: [],
        activities: [],
        metadata: {}
    };
    console.log('Testando transação inválida...');
    const result1 = await handler.beforeToolExecution(context1);
    console.log(`\nStatus: ${result1.status}`);
    if (result1.feedback) {
        console.log('\nFeedback:');
        console.log(result1.feedback);
    }
    // Test valid payment
    console.log('\n' + '='.repeat(60));
    console.log('Testando transação válida...\n');
    const validPaymentTool = {
        toolName: 'processPayment',
        input: {
            amount: 5000,
            recipientAccount: '12345678',
            currency: 'BRL',
            description: 'Pagamento de serviços profissionais'
        },
        timestamp: new Date()
    };
    const context2 = {
        currentTool: validPaymentTool,
        toolHistory: [invalidPaymentTool],
        activities: [],
        metadata: {}
    };
    const result2 = await handler.beforeToolExecution(context2);
    console.log(`Status: ${result2.status}`);
    console.log('Metadata:', JSON.stringify(result2.metadata, null, 2));
}
async function testDynamicPolicyUpdate() {
    console.log('\n\n' + '='.repeat(60));
    console.log('🔄 Teste 3: Atualização Dinâmica de Política\n');
    console.log('1. Atualizando política na API...');
    // Update policy via API
    const response = await fetch('http://localhost:3001/api/v1/policies/toneCheck', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            config: {
                negativeWords: ['teste', 'problema'],
                communicationTools: ['sendEmail'],
                maxExclamations: 1,
                absoluteWords: ['SEMPRE'],
                capsWordThreshold: 1,
                enabled: true
            }
        })
    });
    const updateResult = await response.json();
    console.log('✓ Política atualizada:', updateResult.message);
    // Reload policy
    console.log('\n2. Recarregando política no handler...');
    const handler = new ToneCheckHandlerV2();
    await handler.reloadConfig();
    // Test with updated policy
    console.log('\n3. Testando com nova política...');
    const testTool = {
        toolName: 'sendEmail',
        input: {
            message: 'Isso é um teste com um problema.'
        },
        timestamp: new Date()
    };
    const context = {
        currentTool: testTool,
        toolHistory: [],
        activities: [],
        metadata: {}
    };
    const result = await handler.beforeToolExecution(context);
    console.log(`\nStatus: ${result.status}`);
    if (result.feedback) {
        console.log('\nFeedback (com nova política):');
        console.log(result.feedback);
    }
    console.log('\n✓ Política dinâmica funcionando! Palavras "teste" e "problema" agora são detectadas.');
}
async function showCacheStats() {
    console.log('\n\n' + '='.repeat(60));
    console.log('📊 Estatísticas de Cache\n');
    const policyLoader = getPolicyLoader();
    const stats = policyLoader.getCacheStats();
    console.log('Cache entries:', stats.size);
    console.log('Políticas em cache:', stats.entries.join(', '));
}
async function main() {
    try {
        // Check API health
        await checkAPIHealth();
        // Run tests
        await testToneCheckWithExternalPolicy();
        await testDataValidationWithExternalPolicy();
        await testDynamicPolicyUpdate();
        await showCacheStats();
        console.log('\n\n' + '='.repeat(60));
        console.log('✅ Todos os Testes Concluídos!');
        console.log('='.repeat(60));
        console.log('\n💡 Recursos Demonstrados:');
        console.log('✓ Handlers carregam políticas da API externa');
        console.log('✓ Fallback automático se API indisponível');
        console.log('✓ Cache com TTL para performance');
        console.log('✓ Políticas podem ser atualizadas dinamicamente');
        console.log('✓ Retry automático em falhas de rede');
    }
    catch (error) {
        console.error('\n❌ Erro:', error.message);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=api-integration.js.map