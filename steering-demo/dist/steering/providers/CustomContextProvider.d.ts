/**
 * CustomContextProvider - Custom context provider for additional tracking
 */
import { ContextProvider, AgentActivity } from '../types';
export declare class CustomContextProvider implements ContextProvider {
    private modelResponses;
    private toolCalls;
    private errors;
    private anomalies;
    observe(activity: AgentActivity): void;
    getContext(): Record<string, any>;
    private detectAnomalies;
    private calculateHealth;
    reset(): void;
}
//# sourceMappingURL=CustomContextProvider.d.ts.map