import * as readline from 'readline';
export class ApprovalHandler {
    name = 'ApprovalFlow';
    criticalOperations = [
        'deployToProduction',
        'deleteDatabase',
        'deleteUser',
        'modifyPermissions',
        'executeProductionQuery'
    ];
    async beforeToolExecution(context) {
        const tool = context.currentTool;
        if (!tool || !this.criticalOperations.includes(tool.toolName)) {
            return { status: 'approved' };
        }
        const request = {
            operation: tool.toolName,
            details: tool.input,
            risk: this.assessRisk(tool.toolName, tool.input)
        };
        console.log('\n' + '='.repeat(60));
        console.log('🚨 APROVAÇÃO NECESSÁRIA');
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
                    risk: request.risk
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
                    reason: decision.reason
                }
            };
        }
    }
    assessRisk(operation, input) {
        if (operation.includes('delete') || operation.includes('drop')) {
            return 'critical';
        }
        if (operation.includes('production') || operation.includes('deploy')) {
            return 'high';
        }
        if (operation.includes('modify') || operation.includes('update')) {
            return 'medium';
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
}
//# sourceMappingURL=ApprovalHandler.js.map