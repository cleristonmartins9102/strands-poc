/**
 * ApprovalHandlerV2 - Human approval using external policies from API
 */
import * as readline from 'readline';
import { getPolicyLoader } from '../services/PolicyLoader';
export class ApprovalHandlerV2 {
    name = 'ApprovalFlowV2';
    config = null;
    policyLoader = getPolicyLoader();
    fallbackConfig = {
        criticalOperations: [
            'deployToProduction',
            'deleteDatabase',
            'deleteUser',
            'modifyPermissions',
            'executeProductionQuery'
        ],
        riskLevels: {
            critical: ['delete', 'drop', 'destroy'],
            high: ['production', 'deploy', 'migrate'],
            medium: ['modify', 'update', 'change'],
            low: ['read', 'query', 'select']
        },
        requireApproval: true,
        approvalTimeout: 300000
    };
    async beforeToolExecution(context) {
        await this.loadConfig();
        if (!this.config?.requireApproval) {
            return {
                status: 'approved',
                metadata: { approvalDisabled: true }
            };
        }
        const tool = context.currentTool;
        if (!tool || !this.config.criticalOperations.includes(tool.toolName)) {
            return { status: 'approved' };
        }
        const request = {
            operation: tool.toolName,
            details: tool.input,
            risk: this.assessRisk(tool.toolName, tool.input)
        };
        console.log('\n' + '='.repeat(60));
        console.log('🚨 APROVAÇÃO NECESSÁRIA (Política Externa)');
        console.log('='.repeat(60));
        console.log(`\nOperação: ${request.operation}`);
        console.log(`Nível de Risco: ${this.formatRisk(request.risk)}`);
        console.log('\nDetalhes:');
        console.log(JSON.stringify(request.details, null, 2));
        console.log('\n' + '='.repeat(60));
        const decision = await this.requestApproval();
        if (decision.approved) {
            return {
                status: 'approved',
                metadata: {
                    approvedBy: decision.user,
                    approvedAt: decision.timestamp,
                    reason: decision.reason,
                    risk: request.risk,
                    policySource: 'external-api',
                    handlerVersion: 'v2'
                }
            };
        }
        else {
            return {
                status: 'reject',
                feedback: `Operação rejeitada: ${decision.reason}`,
                metadata: {
                    rejectedBy: decision.user,
                    rejectedAt: decision.timestamp,
                    reason: decision.reason,
                    policySource: 'external-api'
                }
            };
        }
    }
    async loadConfig() {
        if (this.config) {
            return;
        }
        try {
            this.config = await this.policyLoader.loadPolicy('approval', this.fallbackConfig);
            console.log('✓ Loaded approval policy from external API');
        }
        catch (error) {
            console.warn('⚠️  Using fallback approval config:', error.message);
            this.config = this.fallbackConfig;
        }
    }
    assessRisk(operation, input) {
        if (!this.config)
            return 'medium';
        const operationLower = operation.toLowerCase();
        // Check critical keywords
        for (const keyword of this.config.riskLevels.critical) {
            if (operationLower.includes(keyword.toLowerCase())) {
                return 'critical';
            }
        }
        // Check high risk keywords
        for (const keyword of this.config.riskLevels.high) {
            if (operationLower.includes(keyword.toLowerCase())) {
                return 'high';
            }
        }
        // Check medium risk keywords
        for (const keyword of this.config.riskLevels.medium) {
            if (operationLower.includes(keyword.toLowerCase())) {
                return 'medium';
            }
        }
        return 'low';
    }
    formatRisk(risk) {
        const riskEmojis = {
            low: '🟢 BAIXO',
            medium: '🟡 MÉDIO',
            high: '🟠 ALTO',
            critical: '🔴 CRÍTICO'
        };
        return riskEmojis[risk];
    }
    async requestApproval() {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        return new Promise((resolve) => {
            rl.question('\nAprovar operação? (s/n): ', (answer) => {
                const approved = answer.toLowerCase() === 's';
                if (approved) {
                    rl.question('Motivo da aprovação: ', (reason) => {
                        rl.close();
                        resolve({
                            approved: true,
                            user: process.env.USER || 'system',
                            reason: reason || 'Aprovado',
                            timestamp: new Date()
                        });
                    });
                }
                else {
                    rl.question('Motivo da rejeição: ', (reason) => {
                        rl.close();
                        resolve({
                            approved: false,
                            user: process.env.USER || 'system',
                            reason: reason || 'Rejeitado',
                            timestamp: new Date()
                        });
                    });
                }
            });
        });
    }
    async reloadConfig() {
        this.config = null;
        this.policyLoader.clearCache('approval');
        await this.loadConfig();
        console.log('✓ Approval policy reloaded');
    }
}
//# sourceMappingURL=ApprovalHandlerV2.js.map