/**
 * ToneCheckHandlerV2 - Validates tone using external policies from API
 */
import { SteeringHandler, AgentContext, SteeringResult } from '../types';
export declare class ToneCheckHandlerV2 implements SteeringHandler {
    name: string;
    private config;
    private policyLoader;
    private fallbackConfig;
    beforeToolExecution(context: AgentContext): Promise<SteeringResult>;
    private loadConfig;
    private extractContent;
    private analyzeTone;
    private buildFeedback;
    reloadConfig(): Promise<void>;
}
//# sourceMappingURL=ToneCheckHandlerV2.d.ts.map