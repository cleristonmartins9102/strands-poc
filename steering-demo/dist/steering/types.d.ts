/**
 * Core Types for Strands Steering System
 */
export type SteeringStatus = 'approved' | 'guide' | 'reject' | 'retry' | 'pause';
export interface SteeringResult {
    status: SteeringStatus;
    feedback?: string;
    metadata?: Record<string, any>;
}
export interface ToolInvocation {
    toolName: string;
    input: Record<string, any>;
    timestamp: Date;
    executionTime?: number;
    success?: boolean;
    error?: string;
}
export interface AgentActivity {
    type: 'tool_call' | 'model_response' | 'error';
    timestamp: Date;
    data: any;
}
export interface AgentContext {
    currentTool?: ToolInvocation;
    toolHistory: ToolInvocation[];
    activities: AgentActivity[];
    metadata: Record<string, any>;
}
export interface SteeringHandler {
    name: string;
    beforeToolExecution?(context: AgentContext): SteeringResult | Promise<SteeringResult>;
    afterModelResponse?(context: AgentContext): SteeringResult | Promise<SteeringResult>;
}
export interface ContextProvider {
    observe(activity: AgentActivity): void;
    getContext(): Record<string, any>;
}
export interface SteeringConfig {
    handlers: SteeringHandler[];
    providers?: ContextProvider[];
}
export interface ValidationError {
    field: string;
    message: string;
    value?: any;
}
export interface ApprovalRequest {
    operation: string;
    details: Record<string, any>;
    risk: 'low' | 'medium' | 'high' | 'critical';
}
export interface ApprovalDecision {
    approved: boolean;
    user?: string;
    reason?: string;
    timestamp: Date;
}
//# sourceMappingURL=types.d.ts.map