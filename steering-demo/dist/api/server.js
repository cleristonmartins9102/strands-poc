/**
 * API REST - Agent com Steering
 */
import express from 'express';
import { SteeringAgent } from '../agent/agent';
const app = express();
app.use(express.json());
const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) {
    console.error('❌ ANTHROPIC_API_KEY não configurada!');
    process.exit(1);
}
const agent = new SteeringAgent(apiKey);
// POST /chat - Conversa com o agent
app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({
                success: false,
                error: 'Campo "message" é obrigatório'
            });
        }
        console.log('\n📨 Nova mensagem:', message);
        const response = await agent.chat(message);
        return res.json({
            success: true,
            response,
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        console.error('❌ Erro:', error.message);
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
});
// POST /send-email - Atalho direto para enviar email
app.post('/send-email', async (req, res) => {
    try {
        const { to, subject, message } = req.body;
        if (!to || !subject || !message) {
            return res.status(400).json({
                success: false,
                error: 'Campos obrigatórios: to, subject, message'
            });
        }
        console.log('\n📧 Requisição de envio de email');
        const userMessage = `Envie um email para ${to} com o assunto "${subject}" e a seguinte mensagem: ${message}`;
        const response = await agent.chat(userMessage);
        return res.json({
            success: true,
            response,
            email: { to, subject, message },
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        console.error('❌ Erro:', error.message);
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
});
// GET /health
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'steering-agent-api',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log('\n🚀 API rodando em http://localhost:' + PORT);
    console.log('\n📮 Endpoints disponíveis:');
    console.log('   POST /chat - Conversa com o agent');
    console.log('   POST /send-email - Envia email via agent');
    console.log('   GET  /health - Health check');
    console.log('\n💡 Exemplos de uso:');
    console.log('\n# Chat genérico');
    console.log('curl -X POST http://localhost:3000/chat \\');
    console.log('  -H "Content-Type: application/json" \\');
    console.log('  -d \'{"message":"Envia um email pro suporte dizendo que estou MUITO frustrado"}\'');
    console.log('\n# Enviar email direto');
    console.log('curl -X POST http://localhost:3000/send-email \\');
    console.log('  -H "Content-Type: application/json" \\');
    console.log('  -d \'{"to":"suporte@empresa.com","subject":"URGENTE","message":"NUNCA funciona!"}\'');
    console.log('');
});
//# sourceMappingURL=server.js.map