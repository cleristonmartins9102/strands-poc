/**
 * Strands Steering Demo - Entry Point
 * Agent with Steering Integration
 */
export * from './steering/types';
// Steering Handler
export { ToneCheckHandler } from './steering/handlers/ToneCheckHandler';
// Agent
export { SteeringAgent } from './agent/agent';
export { availableTools, executeTool, sendEmailTool } from './agent/tools';
console.log('🎯 Strands Steering Demo - Agent + Steering');
console.log('\nPara executar:');
console.log('  export ANTHROPIC_API_KEY="sua-chave"');
console.log('  npm start    # Demo');
console.log('  npm run api  # API REST');
//# sourceMappingURL=index.js.map