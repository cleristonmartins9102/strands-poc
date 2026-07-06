/**
 * Agent com Claude API + Steering
 */
import Anthropic from '@anthropic-ai/sdk';
import { ToneCheckHandler } from '../steering/handlers/ToneCheckHandler';
import { availableTools, executeTool } from './tools';
export class SteeringAgent {
    client;
    toneChecker = new ToneCheckHandler();
    toolHistory = [];
    model = 'claude-3-5-sonnet-20241022';
    constructor(apiKey) {
        this.client = new Anthropic({
            apiKey: apiKey || process.env.ANTHROPIC_API_KEY
        });
    }
    async chat(userMessage) {
        console.log('\n👤 Usuário:', userMessage);
        console.log('\n🤖 Agent processando...\n');
        let messages = [
            { role: 'user', content: userMessage }
        ];
        let continueLoop = true;
        let finalResponse = '';
        while (continueLoop) {
            const response = await this.client.messages.create({
                model: this.model,
                max_tokens: 1024,
                tools: availableTools,
                messages: messages
            });
            console.log('💭 Stop reason:', response.stop_reason);
            // Se o agent terminou sem chamar tool
            if (response.stop_reason === 'end_turn') {
                const textContent = response.content.find(c => c.type === 'text');
                if (textContent && 'text' in textContent) {
                    finalResponse = textContent.text;
                }
                continueLoop = false;
                break;
            }
            // Se o agent quer usar uma tool
            if (response.stop_reason === 'tool_use') {
                const toolUse = response.content.find(c => c.type === 'tool_use');
                if (toolUse && 'name' in toolUse && 'input' in toolUse) {
                    const toolName = toolUse.name;
                    const toolInput = toolUse.input;
                    console.log(`\n🔧 Agent quer usar tool: ${toolName}`);
                    console.log('📝 Input:', JSON.stringify(toolInput, null, 2));
                    // 🚦 STEERING INTERCEPTA AQUI
                    const steeringResult = await this.runSteering(toolName, toolInput);
                    if (steeringResult.status === 'approved') {
                        console.log('✅ Steering APROVOU - Executando tool\n');
                        // Executa a tool
                        const toolResult = await executeTool(toolName, toolInput);
                        // Retorna resultado para o agent
                        messages.push({
                            role: 'assistant',
                            content: response.content
                        });
                        messages.push({
                            role: 'user',
                            content: [
                                {
                                    type: 'tool_result',
                                    tool_use_id: toolUse.id,
                                    content: toolResult
                                }
                            ]
                        });
                    }
                    else if (steeringResult.status === 'guide') {
                        console.log('⚠️  Steering deu GUIDE - Agent deve reformular\n');
                        console.log('💬 Feedback:', steeringResult.feedback);
                        // Retorna feedback para o agent reformular
                        messages.push({
                            role: 'assistant',
                            content: response.content
                        });
                        messages.push({
                            role: 'user',
                            content: [
                                {
                                    type: 'tool_result',
                                    tool_use_id: toolUse.id,
                                    content: `STEERING BLOQUEOU: ${steeringResult.feedback}\n\nPor favor, reformule a mensagem seguindo as diretrizes e tente novamente.`,
                                    is_error: true
                                }
                            ]
                        });
                    }
                    else if (steeringResult.status === 'reject') {
                        console.log('❌ Steering REJEITOU - Operação cancelada\n');
                        messages.push({
                            role: 'assistant',
                            content: response.content
                        });
                        messages.push({
                            role: 'user',
                            content: [
                                {
                                    type: 'tool_result',
                                    tool_use_id: toolUse.id,
                                    content: `OPERAÇÃO REJEITADA: ${steeringResult.feedback}`,
                                    is_error: true
                                }
                            ]
                        });
                        continueLoop = false;
                        finalResponse = `Operação rejeitada pelo sistema de segurança: ${steeringResult.feedback}`;
                    }
                }
            }
        }
        console.log('\n🤖 Agent:', finalResponse);
        return finalResponse;
    }
    async runSteering(toolName, input) {
        const tool = {
            toolName,
            input,
            timestamp: new Date()
        };
        const context = {
            currentTool: tool,
            toolHistory: this.toolHistory,
            activities: [],
            metadata: {}
        };
        // Executa steering
        const result = this.toneChecker.beforeToolExecution(context);
        // Registra no histórico
        this.toolHistory.push(tool);
        return result;
    }
    clearHistory() {
        this.toolHistory = [];
    }
}
//# sourceMappingURL=agent.js.map