/**
 * CustomContextProvider - Custom context provider for additional tracking
 */
export class CustomContextProvider {
    modelResponses = 0;
    toolCalls = 0;
    errors = [];
    anomalies = [];
    observe(activity) {
        switch (activity.type) {
            case 'tool_call':
                this.toolCalls++;
                this.detectAnomalies(activity);
                break;
            case 'model_response':
                this.modelResponses++;
                break;
            case 'error':
                this.errors.push({
                    timestamp: activity.timestamp,
                    error: activity.data.message || 'Unknown error'
                });
                break;
        }
    }
    getContext() {
        return {
            interactions: {
                modelResponses: this.modelResponses,
                toolCalls: this.toolCalls,
                totalInteractions: this.modelResponses + this.toolCalls
            },
            errors: this.errors,
            anomalies: this.anomalies,
            health: this.calculateHealth()
        };
    }
    detectAnomalies(activity) {
        if (activity.data.executionTime && activity.data.executionTime > 5000) {
            this.anomalies.push(`Slow tool execution: ${activity.data.toolName} took ${activity.data.executionTime}ms`);
        }
        if (activity.data.input && Object.keys(activity.data.input).length === 0) {
            this.anomalies.push(`Empty input for tool: ${activity.data.toolName}`);
        }
    }
    calculateHealth() {
        const errorRate = this.toolCalls > 0 ? this.errors.length / this.toolCalls : 0;
        if (errorRate === 0 && this.anomalies.length === 0) {
            return 'healthy';
        }
        else if (errorRate < 0.1 && this.anomalies.length < 3) {
            return 'warning';
        }
        else {
            return 'critical';
        }
    }
    reset() {
        this.modelResponses = 0;
        this.toolCalls = 0;
        this.errors = [];
        this.anomalies = [];
    }
}
//# sourceMappingURL=CustomContextProvider.js.map