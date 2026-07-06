/**
 * ToolLedgerProvider - Tracks tool usage and collects metrics
 */
import { ContextProvider, AgentActivity, ToolInvocation } from '../types';
export declare class ToolLedgerProvider implements ContextProvider {
    private tools;
    private startTime;
    observe(activity: AgentActivity): void;
    getContext(): Record<string, any>;
    private calculateMetrics;
    private calculateFlags;
    private detectRetries;
    getToolHistory(): ToolInvocation[];
    reset(): void;
}
//# sourceMappingURL=ToolLedgerProvider.d.ts.map