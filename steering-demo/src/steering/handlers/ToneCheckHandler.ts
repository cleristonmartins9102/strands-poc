/**
 * ToneCheckHandler - Validates tone of messages before sending
 */

import { SteeringHandler, AgentContext, SteeringResult } from '../types';

export class ToneCheckHandler implements SteeringHandler {
  name = 'ToneChecker';

  private negativeWords = [
    'frustrado', 'irritado', 'furioso', 'raiva', 'ódio',
    'horrível', 'péssimo', 'terrível', 'nunca', 'sempre'
  ];

  private communicationTools = ['sendEmail', 'sendMessage', 'postComment'];

  beforeToolExecution(context: AgentContext): SteeringResult {
    const tool = context.currentTool;

    if (!tool || !this.communicationTools.includes(tool.toolName)) {
      return { status: 'approved' };
    }

    const content = this.extractContent(tool.input);
    const issues = this.analyzeTone(content);

    if (issues.length > 0) {
      return {
        status: 'guide',
        feedback: this.buildFeedback(issues),
        metadata: {
          issues,
          originalContent: content
        }
      };
    }

    return {
      status: 'approved',
      metadata: {
        toneCheck: 'passed'
      }
    };
  }

  private extractContent(input: Record<string, any>): string {
    return input.message || input.content || input.body || '';
  }

  private analyzeTone(content: string): string[] {
    const issues: string[] = [];
    const lowerContent = content.toLowerCase();

    for (const word of this.negativeWords) {
      if (lowerContent.includes(word)) {
        issues.push(`Contém linguagem negativa: "${word}"`);
      }
    }

    if (/[A-Z]{2,}/.test(content)) {
      issues.push('Uso excessivo de maiúsculas (tom agressivo)');
    }

    if ((content.match(/!/g) || []).length > 2) {
      issues.push('Múltiplas exclamações (tom excessivamente emotivo)');
    }

    if (/\b(NUNCA|SEMPRE|TODO MUNDO|NINGUÉM)\b/i.test(content)) {
      issues.push('Generalizações absolutas detectadas');
    }

    return issues;
  }

  private buildFeedback(issues: string[]): string {
    return `
🎭 Problemas de Tom Detectados:

${issues.map(i => `❌ ${i}`).join('\n')}

✅ Diretrizes:
• Use tom profissional e respeitoso
• Seja específico sobre o problema
• Evite generalizações e linguagem negativa
• Sugira soluções construtivas
    `.trim();
  }
}
