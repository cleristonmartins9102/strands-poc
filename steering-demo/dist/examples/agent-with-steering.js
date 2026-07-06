/**
 * Example: Agent with Steering
 * Demonstração completa: Usuário → Agent → Steering → Tool
 */
import { SteeringAgent } from '../agent/agent';
console.log('🎯 Agent with Steering - Demonstração Completa\n');
console.log('='.repeat(60));
console.log('Fluxo: Usuário → Agent (Claude) → Steering → Tool');
console.log('='.repeat(60));
async function main() {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
        console.error('\n❌ ANTHROPIC_API_KEY não configurada!');
        console.error('Configure: export ANTHROPIC_API_KEY="sua-chave"\n');
        process.exit(1);
    }
    const agent = new SteeringAgent(apiKey);
    // Cenário 1: Usuário pede para enviar email com tom ruim
    console.log('\n\n' + '='.repeat(60));
    console.log('📧 CENÁRIO 1: Email com Tom Inadequado');
    console.log('='.repeat(60));
    await agent.chat('Envia um email pro suporte reclamando que o sistema NUNCA funciona e estou muito frustrado com esse serviço horrível!');
    console.log('\n💡 O que aconteceu:');
    console.log('1. Agent (Claude) entendeu a solicitação');
    console.log('2. Agent decidiu usar a tool sendEmail');
    console.log('3. 🚦 STEERING interceptou e detectou tom inadequado');
    console.log('4. Agent recebeu feedback do steering');
    console.log('5. Agent REFORMULOU a mensagem com tom profissional');
    console.log('6. Steering aprovou');
    console.log('7. Email foi enviado ✅');
    // Aguardar um pouco
    await new Promise(resolve => setTimeout(resolve, 2000));
    // Cenário 2: Usuário pede email com tom bom direto
    console.log('\n\n' + '='.repeat(60));
    console.log('📧 CENÁRIO 2: Email com Tom Profissional');
    console.log('='.repeat(60));
    agent.clearHistory();
    await agent.chat('Envia um email para suporte@empresa.com perguntando sobre o status do ticket #12345');
    console.log('\n💡 O que aconteceu:');
    console.log('1. Agent criou email com tom profissional');
    console.log('2. 🚦 STEERING aprovou na primeira tentativa');
    console.log('3. Email foi enviado imediatamente ✅');
    console.log('\n\n' + '='.repeat(60));
    console.log('✅ Demonstração Completa!');
    console.log('='.repeat(60));
    console.log('\n🎯 Recursos Demonstrados:');
    console.log('✓ Agent (Claude API) com tool calling');
    console.log('✓ Steering interceptando chamadas de tools');
    console.log('✓ Feedback loop: Agent reformula baseado no steering');
    console.log('✓ ToneChecker validando tom de mensagens');
    console.log('✓ Tool sendEmail executando apenas após aprovação');
    console.log('\n🏗️ Arquitetura:');
    console.log('');
    console.log('┌─────────────────┐');
    console.log('│     Usuário     │ "Envia email reclamando..."');
    console.log('└────────┬────────┘');
    console.log('         │');
    console.log('         ▼');
    console.log('┌─────────────────┐');
    console.log('│  Agent (Claude) │ Decide usar sendEmail()');
    console.log('└────────┬────────┘');
    console.log('         │');
    console.log('         ▼');
    console.log('┌─────────────────┐');
    console.log('│ 🚦 STEERING     │ ToneChecker valida');
    console.log('│  ToneChecker    │ → GUIDE (reformular)');
    console.log('└────────┬────────┘');
    console.log('         │ feedback');
    console.log('         ▼');
    console.log('┌─────────────────┐');
    console.log('│  Agent (Claude) │ Reformula mensagem');
    console.log('└────────┬────────┘');
    console.log('         │');
    console.log('         ▼');
    console.log('┌─────────────────┐');
    console.log('│ 🚦 STEERING     │ → APPROVED ✅');
    console.log('└────────┬────────┘');
    console.log('         │');
    console.log('         ▼');
    console.log('┌─────────────────┐');
    console.log('│  Tool: sendEmail│ 📧 Email enviado!');
    console.log('└─────────────────┘');
}
main().catch(console.error);
//# sourceMappingURL=agent-with-steering.js.map