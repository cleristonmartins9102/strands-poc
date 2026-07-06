/**
 * Example: Approval Flow
 * Demonstrates human-in-the-loop approval for critical operations
 */
import { ApprovalHandler } from '../steering/handlers/ApprovalHandler';
console.log('🚨 Exemplo: Approval Flow\n');
console.log('='.repeat(60));
console.log('\nEste exemplo demonstra aprovação humana para operações críticas.');
console.log('Você será solicitado a aprovar ou rejeitar as operações.\n');
const handler = new ApprovalHandler();
async function simulateApprovalFlow() {
    console.log('🚀 Cenário 1: Deploy para Produção\n');
    const deployTool = {
        toolName: 'deployToProduction',
        input: {
            version: 'v2.5.0',
            environment: 'production',
            estimatedUsers: '50,000+',
            changes: [
                'Nova feature de pagamentos',
                'Correções de segurança',
                'Melhorias de performance'
            ]
        },
        timestamp: new Date()
    };
    const context1 = {
        currentTool: deployTool,
        toolHistory: [],
        activities: [],
        metadata: {}
    };
    const result1 = await handler.beforeToolExecution(context1);
    console.log('\n' + '='.repeat(60));
    console.log('\nResultado da aprovação:');
    console.log('Status:', result1.status);
    console.log('Metadata:', JSON.stringify(result1.metadata, null, 2));
    if (result1.status === 'approved') {
        console.log('\n✅ Deploy executado com sucesso!');
    }
    else {
        console.log('\n❌ Deploy cancelado.');
        if (result1.feedback) {
            console.log('Motivo:', result1.feedback);
        }
    }
    console.log('\n' + '='.repeat(60));
    console.log('\n🗑️  Cenário 2: Exclusão de Database\n');
    const deleteTool = {
        toolName: 'deleteDatabase',
        input: {
            databaseName: 'analytics_staging',
            backupPath: '/backups/analytics_staging_2026-07-05.sql',
            reason: 'Database obsoleta - migrada para novo sistema'
        },
        timestamp: new Date()
    };
    const context2 = {
        currentTool: deleteTool,
        toolHistory: [deployTool],
        activities: [],
        metadata: {}
    };
    const result2 = await handler.beforeToolExecution(context2);
    console.log('\n' + '='.repeat(60));
    console.log('\nResultado da aprovação:');
    console.log('Status:', result2.status);
    console.log('Metadata:', JSON.stringify(result2.metadata, null, 2));
    if (result2.status === 'approved') {
        console.log('\n✅ Database excluída com sucesso!');
    }
    else {
        console.log('\n❌ Exclusão cancelada.');
        if (result2.feedback) {
            console.log('Motivo:', result2.feedback);
        }
    }
    console.log('\n' + '='.repeat(60));
    console.log('\n💡 Lições Aprendidas:');
    console.log('✓ Operações críticas pausam para aprovação humana');
    console.log('✓ Contexto completo é exibido para decisão informada');
    console.log('✓ Nível de risco é calculado automaticamente');
    console.log('✓ Audit trail completo é mantido (quem, quando, por quê)');
    console.log('✓ Rejeição cancela operação com motivo documentado');
}
simulateApprovalFlow().catch(console.error);
//# sourceMappingURL=approval-flow.js.map