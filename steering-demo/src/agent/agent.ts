import Anthropic from '@anthropic-ai/sdk';
import { ToneCheckHandler } from '../steering/handlers/ToneCheckHandler';
import { AgentContext, ToolInvocation, SteeringResult } from '../steering/types';
import { availableTools, executeTool } from './tools';

// Agent class that integrates Claude API with Steering
export class SteeringAgent {
  private client: Anthropic;
  private toneChecker = new ToneCheckHandler();
  private toolHistory: ToolInvocation[] = [];
  private model = 'claude-3-5-sonnet-20241022';

  constructor(apiKey?: string) {
    this.client = new Anthropic({
      apiKey: apiKey || process.env.ANTHROPIC_API_KEY
    });
  }

  async chat(userMessage: string): Promise<string> {
    console.log('\n👤 Usuário:', userMessage);
    console.log('\n🤖 Agent processando...\n');

    let messages: Anthropic.MessageParam[] = [
      { role: 'user', content: userMessage }
    ];

    let continueLoop = true;
    let finalResponse = '';

    while (continueLoop) {
      try {
        const response = await this.client.messages.create({
          model: this.model,
          max_tokens: 1024,
          tools: availableTools as any,
          messages: messages
        });

        console.log('💭 Stop reason:', response.stop_reason);

        if (response.stop_reason === 'end_turn') {
          const textContent = response.content.find(c => c.type === 'text');
          if (textContent && 'text' in textContent) {
            finalResponse = textContent.text;
          }
          continueLoop = false;
          break;
        }

        if (response.stop_reason === 'tool_use') {
          const toolUse = response.content.find(c => c.type === 'tool_use');
          if (toolUse && 'name' in toolUse && 'input' in toolUse) {
            const toolName = toolUse.name;
            const toolInput = toolUse.input as Record<string, any>;

            console.log(`\n🔧 Agent quer usar tool: ${toolName}`);
            console.log('📝 Input:', JSON.stringify(toolInput, null, 2));

            // 🚦 STEERING INTERCEPTA AQUI
            const steeringResult = await this.runSteering(toolName, toolInput);

            if (steeringResult.status === 'approved') {
              console.log('✅ Steering APROVOU - Executando tool\n');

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

            } else if (steeringResult.status === 'guide') {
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

            } else if (steeringResult.status === 'reject') {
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
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error('❌ Erro no agent:', errorMessage);
        finalResponse = `Erro ao processar: ${errorMessage}`;
        continueLoop = false;
      }
    }

    console.log('\n🤖 Agent:', finalResponse);
    return finalResponse;
  }

  private async runSteering(toolName: string, input: Record<string, any>): Promise<SteeringResult> {
    const tool: ToolInvocation = {
      toolName,
      input,
      timestamp: new Date()
    };

    const context: AgentContext = {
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
