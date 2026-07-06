/**
 * Run All Examples
 * Executes all steering examples sequentially
 */
import { spawn } from 'child_process';
import { join } from 'path';
console.log('🎯 Executando Todos os Exemplos de Steering\n');
console.log('='.repeat(60));
const examples = [
    { name: 'Tone Checker', script: 'tone-checker.ts' },
    { name: 'Data Validator', script: 'data-validator.ts' },
    { name: 'Approval Flow', script: 'approval-flow.ts' }
];
async function runExample(name, script) {
    return new Promise((resolve, reject) => {
        console.log(`\n\n${'='.repeat(60)}`);
        console.log(`▶️  Executando: ${name}`);
        console.log('='.repeat(60));
        const scriptPath = join(__dirname, script);
        const child = spawn('tsx', [scriptPath], {
            stdio: 'inherit',
            shell: true
        });
        child.on('close', (code) => {
            if (code === 0) {
                console.log(`\n✅ ${name} - Concluído`);
                resolve();
            }
            else {
                console.log(`\n❌ ${name} - Erro (código ${code})`);
                reject(new Error(`${name} failed with code ${code}`));
            }
        });
        child.on('error', (error) => {
            console.error(`\n❌ ${name} - Erro:`, error.message);
            reject(error);
        });
    });
}
async function runAllExamples() {
    console.log('\n📋 Exemplos que serão executados:');
    examples.forEach((ex, i) => {
        console.log(`  ${i + 1}. ${ex.name}`);
    });
    for (const example of examples) {
        try {
            await runExample(example.name, example.script);
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        catch (error) {
            console.error(`\nFalha ao executar ${example.name}`);
            console.error('Continuando com os próximos exemplos...\n');
        }
    }
    console.log('\n\n' + '='.repeat(60));
    console.log('🎉 Todos os Exemplos Foram Executados!');
    console.log('='.repeat(60));
    console.log('\n📊 Resumo:');
    console.log('✓ Tone Checker: Validação de tom em comunicações');
    console.log('✓ Data Validator: Validação de dados críticos');
    console.log('✓ Approval Flow: Aprovação humana para operações sensíveis');
    console.log('\n💡 Próximos Passos:');
    console.log('• Explore o código-fonte em src/steering/handlers/');
    console.log('• Crie seus próprios handlers customizados');
    console.log('• Integre com Strands Agents em produção');
    console.log('• Leia ARCHITECTURE.md para entender o design');
    console.log('\n📚 Recursos:');
    console.log('• README.md - Documentação completa');
    console.log('• EXAMPLES.md - Exemplos detalhados');
    console.log('• QUICK_START.md - Guia rápido (5 minutos)');
}
runAllExamples().catch((error) => {
    console.error('\n❌ Erro ao executar exemplos:', error.message);
    process.exit(1);
});
//# sourceMappingURL=run-all.js.map