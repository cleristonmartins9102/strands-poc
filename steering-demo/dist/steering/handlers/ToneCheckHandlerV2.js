/**
 * ToneCheckHandlerV2 - Validates tone using external policies from API
 */
import { getPolicyLoader } from '../services/PolicyLoader';
export class ToneCheckHandlerV2 {
    name = 'ToneCheckerV2';
    config = null;
    policyLoader = getPolicyLoader();
    // Fallback config (used if API is unavailable)
    fallbackConfig = {
        negativeWords: [
            'frustrado', 'irritado', 'furioso', 'raiva', 'ódio',
            'horrível', 'péssimo', 'terrível', 'nunca', 'sempre'
        ],
        communicationTools: ['sendEmail', 'sendMessage', 'postComment'],
        maxExclamations: 2,
        absoluteWords: ['NUNCA', 'SEMPRE', 'TODO MUNDO', 'NINGUÉM'],
        capsWordThreshold: 2,
        enabled: true
    };
    async beforeToolExecution(context) {
        // Load config from API
        await this.loadConfig();
        if (!this.config?.enabled) {
            return { status: 'approved', metadata: { handlerDisabled: true } };
        }
        const tool = context.currentTool;
        if (!tool || !this.config.communicationTools.includes(tool.toolName)) {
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
                    originalContent: content,
                    policySource: 'external-api',
                    handlerVersion: 'v2'
                }
            };
        }
        return {
            status: 'approved',
            metadata: {
                toneCheck: 'passed',
                policySource: 'external-api'
            }
        };
    }
    async loadConfig() {
        if (this.config) {
            return; // Already loaded
        }
        try {
            this.config = await this.policyLoader.loadPolicy('toneCheck', this.fallbackConfig);
            console.log('✓ Loaded tone check policy from external API');
        }
        catch (error) {
            console.warn('⚠️  Using fallback tone check config:', error.message);
            this.config = this.fallbackConfig;
        }
    }
    extractContent(input) {
        return input.message || input.content || input.body || '';
    }
    analyzeTone(content) {
        if (!this.config) {
            return [];
        }
        const issues = [];
        const lowerContent = content.toLowerCase();
        // Check negative words
        for (const word of this.config.negativeWords) {
            if (lowerContent.includes(word)) {
                issues.push(`Contém linguagem negativa: "${word}"`);
            }
        }
        // Check excessive caps
        const capsWords = content.match(/[A-Z]{2,}/g) || [];
        if (capsWords.length >= this.config.capsWordThreshold) {
            issues.push(`Uso excessivo de maiúsculas (${capsWords.length} palavras - tom agressivo)`);
        }
        // Check exclamations
        const exclamations = (content.match(/!/g) || []).length;
        if (exclamations > this.config.maxExclamations) {
            issues.push(`Múltiplas exclamações (${exclamations} - tom excessivamente emotivo)`);
        }
        // Check absolute words
        for (const word of this.config.absoluteWords) {
            const regex = new RegExp(`\\b${word}\\b`, 'i');
            if (regex.test(content)) {
                issues.push(`Generalização absoluta detectada: "${word}"`);
            }
        }
        return issues;
    }
    buildFeedback(issues) {
        return `
🎭 Problemas de Tom Detectados (Política Externa):

${issues.map(i => `❌ ${i}`).join('\n')}

✅ Diretrizes:
• Use tom profissional e respeitoso
• Seja específico sobre o problema
• Evite generalizações e linguagem negativa
• Sugira soluções construtivas

📡 Política carregada de: API Externa
    `.trim();
    }
    async reloadConfig() {
        this.config = null;
        this.policyLoader.clearCache('toneCheck');
        await this.loadConfig();
        console.log('✓ Tone check policy reloaded');
    }
}
//# sourceMappingURL=ToneCheckHandlerV2.js.map