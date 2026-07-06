/**
 * DataValidationHandlerV2 - Validates data using external policies from API
 */
import { SteeringHandler, AgentContext, SteeringResult } from '../types';
export declare class DataValidationHandlerV2 implements SteeringHandler {
    name: string;
    private config;
    private policyLoader;
    private fallbackConfig;
    private validationRules;
    beforeToolExecution(context: AgentContext): Promise<SteeringResult>;
    private loadConfig;
    private validatePayment;
    private validateQuery;
    private validateDelete;
    private buildValidationFeedback;
    reloadConfig(): Promise<void>;
}
//# sourceMappingURL=DataValidationHandlerV2.d.ts.map