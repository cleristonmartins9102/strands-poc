# Strands Steering Demo

Demonstração completa de **Agent (LLM) + Tools + Steering** em produção.

## 🎯 O que é isso?

Um sistema onde um **Agent AI** (Claude) usa ferramentas, mas um **Steering Layer** intercepta e valida cada ação antes de executar.

### Fluxo:

```
Usuário → Agent (Claude) → 🚦 Steering → Tool → Resultado
```

---

## 📁 Estrutura do Projeto

```
src/
├── agent/
│   ├── agent.ts              # Agent com Claude API
│   └── tools.ts              # Ferramentas disponíveis (sendEmail)
├── steering/
│   ├── types.ts              # Tipos TypeScript
│   ├── handlers/
│   │   ├── ToneCheckHandler.ts       # Valida tom de mensagens
│   │   ├── DataValidationHandler.ts  # Valida dados críticos
│   │   └── ApprovalHandler.ts        # Aprovação humana
│   └── providers/
│       ├── ToolLedgerProvider.ts     # Rastreia uso de tools
│       └── CustomContextProvider.ts  # Contexto customizado
├── examples/
│   └── agent-with-steering.ts        # Demo completa
└── index.ts                           # Entry point
```

---

## 🚀 Como Executar

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar API Key

```bash
export ANTHROPIC_API_KEY="sua-chave-aqui"
```

### 3. Executar Demo

```bash
npm start
```

---

## 📊 O que Acontece?

### Cenário 1: Tom Inadequado → Reformulação Automática

**Usuário:**
> "Envia um email pro suporte reclamando que o sistema NUNCA funciona e estou muito frustrado!"

**Fluxo:**

1. **Agent (Claude)** entende e decide usar `sendEmail()`
2. **Agent gera mensagem:** "Estou MUITO frustrado! Isso NUNCA funciona!"
3. **🚦 Steering intercepta:** ToneChecker detecta tom inadequado
4. **Steering retorna:** `GUIDE` + feedback
5. **Agent recebe feedback e REFORMULA:** "Prezada equipe, gostaria de reportar..."
6. **🚦 Steering aprova:** `APPROVED` ✅
7. **Tool executa:** 📧 Email enviado!

### Cenário 2: Tom Profissional → Aprovação Imediata

**Usuário:**
> "Envia email para suporte@empresa.com perguntando sobre ticket #12345"

**Fluxo:**

1. Agent cria mensagem profissional
2. 🚦 Steering aprova na primeira tentativa ✅
3. 📧 Email enviado imediatamente!

---

## 🏗️ Arquitetura

```
┌─────────────────────────────────────────┐
│  Usuário                                 │
│  "Envia email reclamando..."            │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│  Agent (Claude API)                      │
│  - Entende a solicitação                │
│  - Decide usar tool: sendEmail()        │
│  - Gera: {to, subject, message}         │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│  🚦 STEERING LAYER                      │
│                                          │
│  beforeToolExecution()                   │
│  ├─ ToneCheckHandler                    │
│  ├─ DataValidationHandler               │
│  └─ ApprovalHandler                     │
│                                          │
│  Retorna: approved | guide | reject     │
└──────────────────┬──────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
        ▼                     ▼
   ✅ APPROVED          ⚠️ GUIDE/REJECT
        │                     │
        ▼                     └─> Agent reformula
┌─────────────────┐
│  Tool Execution │
│  (sendEmail)    │
└─────────────────┘
```

---

## 🔧 Componentes

### Agent (`src/agent/agent.ts`)

- Integração com Claude API (Anthropic)
- Tool calling nativo
- Loop de feedback com steering
- Reformulação automática quando rejeitado

### Tools (`src/agent/tools.ts`)

- **sendEmail**: Envia emails
- Fácil adicionar novas tools (sendSlack, createTicket, etc.)

### Steering Handlers

#### ToneCheckHandler
Valida tom de mensagens antes de enviar:
- Detecta linguagem negativa
- Identifica uso excessivo de maiúsculas
- Verifica generalizações (NUNCA, SEMPRE)
- Conta exclamações excessivas

#### DataValidationHandler
Valida dados críticos:
- Transações financeiras
- Queries SQL perigosas
- Operações de exclusão

#### ApprovalHandler
Solicita aprovação humana para operações críticas:
- Deploy para produção
- Exclusão de dados
- Modificação de permissões

---

## 💡 Casos de Uso

### Customer Support
- Agent responde tickets
- Steering garante tom profissional
- Previne respostas inadequadas

### Automated Emails
- Agent envia emails automáticos
- Steering valida conteúdo
- Bloqueia spam ou conteúdo impróprio

### Compliance
- Agent gera documentos
- Steering valida conformidade
- Garante padrões regulatórios

### Data Operations
- Agent executa queries
- Steering valida segurança
- Previne operações perigosas

---

## 📝 Código de Exemplo

```typescript
import { SteeringAgent } from './src';

const agent = new SteeringAgent(process.env.ANTHROPIC_API_KEY);

// Agent automaticamente usa steering
const response = await agent.chat(
  'Envia email pro suporte reclamando que nunca funciona!'
);

// Steering intercepta, agent reformula, email aprovado e enviado ✅
```

---

## 🎯 Status dos Steering

- **`approved`**: Tool executa normalmente ✅
- **`guide`**: Agent recebe feedback e reformula 🔄
- **`reject`**: Operação completamente bloqueada ❌
- **`retry`**: Tenta novamente após correção 🔁
- **`pause`**: Aguarda condição externa ⏸️

---

## 🚀 Próximos Passos

1. **Adicione mais tools**: sendSlack, createTicket, executeQuery
2. **Mais handlers**: SecurityHandler, PermissionHandler
3. **Múltiplos LLMs**: OpenAI, Gemini, etc.
4. **Persistência**: Salve histórico em banco de dados
5. **API REST**: Exponha o agent via HTTP

---

## 📚 Documentação

- `AGENT_DEMO.md` - Documentação técnica detalhada
- `src/agent/` - Código do agent e tools
- `src/steering/` - Handlers e providers
- `src/examples/` - Exemplos executáveis

---

## 🛠️ Tecnologias

- **TypeScript** - Linguagem
- **Claude API** (Anthropic) - LLM
- **Express** - HTTP server (opcional)
- **Node.js** - Runtime

---

## 📄 Licença

MIT

---

## ✨ Features

✅ Agent real com Claude API  
✅ Tool calling nativo  
✅ Steering intercepta ANTES de executar  
✅ Reformulação automática  
✅ Validação de tom  
✅ Validação de dados  
✅ Aprovação humana  
✅ Histórico de ações  
✅ Totalmente tipado (TypeScript)  
✅ Production-ready  

---

**Status**: ✅ Funcionando  
**Requer**: Node.js 20+, ANTHROPIC_API_KEY  
**Versão**: 1.0.0
