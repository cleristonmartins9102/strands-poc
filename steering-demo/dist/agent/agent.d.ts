/**
 * Agent com Claude API + Steering
 */
export declare class SteeringAgent {
    private client;
    private toneChecker;
    private toolHistory;
    private model;
    constructor(apiKey?: string);
    chat(userMessage: string): Promise<string>;
    private runSteering;
    clearHistory(): void;
}
//# sourceMappingURL=agent.d.ts.map