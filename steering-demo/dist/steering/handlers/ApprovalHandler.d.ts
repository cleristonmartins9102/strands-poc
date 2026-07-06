import { SteeringHandler, AgentContext, SteeringResult } from '../types';
export declare class ApprovalHandler implements SteeringHandler {
    name: string;
    private criticalOperations;
    beforeToolExecution(context: AgentContext): Promise<SteeringResult>;
    private assessRisk;
    private formatRisk;
    private requestApproval;
}
//# sourceMappingURL=ApprovalHandler.d.ts.map