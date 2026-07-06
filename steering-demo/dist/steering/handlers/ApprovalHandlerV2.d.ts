/**
 * ApprovalHandlerV2 - Human approval using external policies from API
 */
import { SteeringHandler, AgentContext, SteeringResult } from '../types';
export declare class ApprovalHandlerV2 implements SteeringHandler {
    name: string;
    private config;
    private policyLoader;
    private fallbackConfig;
    beforeToolExecution(context: AgentContext): Promise<SteeringResult>;
    private loadConfig;
    private assessRisk;
    private formatRisk;
    private requestApproval;
    reloadConfig(): Promise<void>;
}
//# sourceMappingURL=ApprovalHandlerV2.d.ts.map