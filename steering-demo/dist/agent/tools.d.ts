export interface Tool {
    name: string;
    description: string;
    input_schema: {
        type: 'object';
        properties: Record<string, any>;
        required: string[];
    };
}
export declare const sendEmailTool: Tool;
export declare const availableTools: Tool[];
export declare function executeTool(toolName: string, input: Record<string, any>): Promise<string>;
//# sourceMappingURL=tools.d.ts.map