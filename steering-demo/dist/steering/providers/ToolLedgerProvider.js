/**
 * ToolLedgerProvider - Tracks tool usage and collects metrics
 */
export class ToolLedgerProvider {
    tools = [];
    startTime = Date.now();
    observe(activity) {
        if (activity.type === 'tool_call') {
            const tool = {
                toolName: activity.data.toolName || 'unknown',
                input: activity.data.input || {},
                timestamp: activity.timestamp,
                executionTime: activity.data.executionTime,
                success: activity.data.success,
                error: activity.data.error
            };
            this.tools.push(tool);
        }
    }
    getContext() {
        return {
            tools: this.tools,
            metrics: this.calculateMetrics(),
            flags: this.calculateFlags()
        };
    }
    calculateMetrics() {
        const totalCalls = this.tools.length;
        const successfulCalls = this.tools.filter(t => t.success !== false).length;
        const failedCalls = totalCalls - successfulCalls;
        const executionTimes = this.tools
            .filter(t => t.executionTime !== undefined)
            .map(t => t.executionTime);
        const avgExecutionTime = executionTimes.length > 0
            ? executionTimes.reduce((a, b) => a + b, 0) / executionTimes.length
            : 0;
        const failureRate = totalCalls > 0 ? failedCalls / totalCalls : 0;
        const toolFrequency = this.tools.reduce((acc, tool) => {
            acc[tool.toolName] = (acc[tool.toolName] || 0) + 1;
            return acc;
        }, {});
        return {
            totalCalls,
            successfulCalls,
            failedCalls,
            failureRate,
            avgExecutionTime,
            toolFrequency,
            sessionDuration: Date.now() - this.startTime
        };
    }
    calculateFlags() {
        const metrics = this.calculateMetrics();
        return {
            hasErrors: metrics.failedCalls > 0,
            highFailureRate: metrics.failureRate > 0.3,
            slowExecution: metrics.avgExecutionTime > 1000,
            manyRetries: this.detectRetries() > 3
        };
    }
    detectRetries() {
        let retries = 0;
        for (let i = 1; i < this.tools.length; i++) {
            const current = this.tools[i];
            const previous = this.tools[i - 1];
            if (current.toolName === previous.toolName &&
                JSON.stringify(current.input) === JSON.stringify(previous.input)) {
                retries++;
            }
        }
        return retries;
    }
    getToolHistory() {
        return [...this.tools];
    }
    reset() {
        this.tools = [];
        this.startTime = Date.now();
    }
}
//# sourceMappingURL=ToolLedgerProvider.js.map