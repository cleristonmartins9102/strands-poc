/**
 * DataValidationHandler - Validates critical data before operations
 */
import { SteeringHandler, AgentContext, SteeringResult } from '../types';
export declare class DataValidationHandler implements SteeringHandler {
    name: string;
    private validationRules;
    beforeToolExecution(context: AgentContext): SteeringResult;
    private validatePayment;
    private validateQuery;
    private validateDelete;
    private buildValidationFeedback;
}
//# sourceMappingURL=DataValidationHandler.d.ts.map