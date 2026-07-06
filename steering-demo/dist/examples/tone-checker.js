/**
 * Example: Tone Checker
 * Demonstrates tone validation before sending messages
 */
import { ToneCheckHandler } from '../steering/handlers/ToneCheckHandler';
console.log('🎭 Exemplo: Tone Checker\n');
console.log('='.repeat(60));
const handler = new ToneCheckHandler();
async function simulateEmailSending() {
    console.log('\n📧 Cenário 1: Email com tom inadequado\n');
    const badEmailTool = {
        toolName: 'sendEmail',
        input: {
            to: 'suporte@empresa.com',
            subject: 'PROBLEMA URGENTE',
            message: 'Estou MUITO frustrado! Vocês NUNCA respondem! Isso é horrível!'
        },
        timestamp: new Date()
    };
    const context1 = {
        currentTool: badEmailTool,
        toolHistory: [],
        activities: [],
        metadata: {}
    };
    const result1 = handler.beforeToolExecution(context1);
    console.log('Status:', result1.status);
    if (result1.feedback) {
        console.log('\nFeedback recebido:');
        console.log(result1.feedback);
    }
    console.log('\n' + '='.repeat(60));
    console.log('\n📧 Cenário 2: Email reformulado com tom profissional\n');
    const goodEmailTool = {
        toolName: 'sendEmail',
        input: {
            to: 'suporte@empresa.com',
            subject: 'Acompanhamento de Solicitação #12345',
            message: `Prezada equipe,

Gostaria de verificar o status da solicitação #12345 enviada em 01/07.
Agradeço se puderem me atualizar sobre o andamento.

Atenciosamente.`
        },
        timestamp: new Date()
    };
    const context2 = {
        currentTool: goodEmailTool,
        toolHistory: [badEmailTool],
        activities: [],
        metadata: {}
    };
    const result2 = handler.beforeToolExecution(context2);
    console.log('Status:', result2.status);
    console.log('Metadata:', JSON.stringify(result2.metadata, null, 2));
    console.log('\n✅ Email aprovado e enviado com sucesso!');
    console.log('\n' + '='.repeat(60));
    console.log('\n📧 Cenário 3: Mensagem com generalizações\n');
    const generalizationTool = {
        toolName: 'sendMessage',
        input: {
            to: 'equipe@empresa.com',
            message: 'NUNCA consigo usar esse sistema! TODO MUNDO tem o mesmo problema!'
        },
        timestamp: new Date()
    };
    const context3 = {
        currentTool: generalizationTool,
        toolHistory: [badEmailTool, goodEmailTool],
        activities: [],
        metadata: {}
    };
    const result3 = handler.beforeToolExecution(context3);
    console.log('Status:', result3.status);
    if (result3.feedback) {
        console.log('\nFeedback recebido:');
        console.log(result3.feedback);
    }
    console.log('\n' + '='.repeat(60));
    console.log('\n💡 Lições Aprendidas:');
    console.log('✓ Handler detecta linguagem negativa automaticamente');
    console.log('✓ Feedback específico ajuda a reformulação');
    console.log('✓ Tom profissional é aprovado sem intervenção');
    console.log('✓ Generalizações são detectadas e bloqueadas');
}
simulateEmailSending().catch(console.error);
//# sourceMappingURL=tone-checker.js.map