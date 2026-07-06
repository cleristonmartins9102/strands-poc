/**
 * ToneCheckHandler - Validates tone of messages before sending
 */
import { SteeringHandler, AgentContext, SteeringResult } from '../types';
export declare class ToneCheckHandler implements SteeringHandler {
    name: string;
    private negativeWords;
    private communicationTools;
    beforeToolExecution(context: AgentContext): SteeringResult;
    private extractContent;
    private analyzeTone;
    private buildFeedback;
}
//# sourceMappingURL=ToneCheckHandler.d.ts.map