/**
 * Simple API - Email com ToneChecker
 */
import express from 'express';
import { ToneCheckHandler } from '../steering/handlers/ToneCheckHandler';
const app = express();
app.use(express.json());
const toneChecker = new ToneCheckHandler();
// POST /send-email - Envia email com validação de tom
app.post('/send-email', async (req, res) => {
    const { to, subject, message } = req.body;
    console.log('\n📧 Nova requisição de email');
    console.log('Para:', to);
    console.log('Assunto:', subject);
    console.log('Mensagem:', message);
    // Criar contexto para o steering
    const tool = {
        toolName: 'sendEmail',
        input: { to, subject, message },
        timestamp: new Date()
    };
    const context = {
        currentTool: tool,
        toolHistory: [],
        activities: [],
        metadata: {}
    };
    // Executar ToneChecker
    const result = toneChecker.beforeToolExecution(context);
    if (result.status === 'approved') {
        console.log('✅ Tom aprovado - Email seria enviado\n');
        return res.json({
            success: true,
            status: 'approved',
            message: 'Email aprovado e enviado com sucesso!',
            data: {
                to,
                subject,
                message,
                sentAt: new Date().toISOString()
            }
        });
    }
    else {
        console.log('❌ Tom rejeitado\n');
        return res.status(400).json({
            success: false,
            status: result.status,
            message: 'Email rejeitado por problema de tom',
            feedback: result.feedback,
            issues: result.metadata?.issues || []
        });
    }
});
// GET /health
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'email-api-with-tone-checker'
    });
});
const PORT = 3000;
app.listen(PORT, () => {
    console.log('\n🚀 API rodando em http://localhost:3000');
    console.log('\n📮 Endpoints:');
    console.log('   POST /send-email - Enviar email com validação de tom');
    console.log('   GET  /health - Health check\n');
    console.log('💡 Teste com:');
    console.log('   curl -X POST http://localhost:3000/send-email \\');
    console.log('     -H "Content-Type: application/json" \\');
    console.log('     -d \'{"to":"teste@email.com","subject":"Oi","message":"Oi tudo bem?"}\'\n');
});
//# sourceMappingURL=simple-api.js.map