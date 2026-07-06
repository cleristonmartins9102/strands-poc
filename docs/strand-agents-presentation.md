# Strand Agents - Apresentação Técnica (5 minutos)

## 🎯 Estrutura da Apresentação

---

## SLIDE 1: Introdução (30s)
**Título:** Strand Agents: Toolkit Open-Source para Agentes de Produção

**Conteúdo:**
- SDK Python/TypeScript para construir agentes AI production-ready
- 6.200+ ⭐ no GitHub
- Origem: sistemas de produção da Amazon
- Empresas usando: Smartsheet, Swisscom, Eightcap

**O que dizer:**
> "Strand Agents é um SDK open-source que simplifica o desenvolvimento de agentes AI para produção. Com mais de 6 mil estrelas no GitHub, ele nasceu de sistemas reais dentro da Amazon e já é usado por empresas como Smartsheet e Swisscom."

---

## SLIDE 2: O Problema (45s)
**Título:** Desafios de Agentes em Produção

**Conteúdo - Antes do Strand:**
- 40+ linhas de código apenas para setup
- Falta de observabilidade e controle
- Erros difíceis de prevenir e debugar
- Prompt engineering não é suficiente (82.5% accuracy)

**Comparação visual:**
```
Sem Strand:         Com Strand:
40+ linhas    →     3 linhas
82.5% accuracy →    100% accuracy
Sem traces    →     Trace automático
```

**O que dizer:**
> "Desenvolver agentes confiáveis é complexo: precisa de muito código boilerplate, falta observabilidade, e prompt engineering sozinho alcança apenas 82% de acurácia. Strand resolve isso reduzindo 40 linhas de setup para apenas 3, com traces automáticos e 100% de acurácia através de steering."

---

## SLIDE 3: Inovação Principal - Steering (60s)
**Título:** Steering > Prompting: Controle Estruturado

**Conteúdo:**
**Lifecycle Hooks para Controle:**
- `BeforeToolCallEvent`: Valida/cancela execução
- `AfterToolCallEvent`: Log e qualidade

**Steering Handlers:**
- Feedback estruturado vs. prompt genérico
- Exemplo: "adicione WHERE clause" vs. "seja mais cuidadoso"
- Agent recupera de TODOS os erros

**Diagrama:**
```
Tool Call → BeforeHook → Validação → Execução → AfterHook → Steering
                ↓                                      ↓
            Cancela se inválido              Feedback estruturado
```

**Benchmark:**
- Steering: **100% accuracy**
- Prompt-only: 82.5%
- Hard-coded workflows: 80.8%

**O que dizer:**
> "A inovação central é o steering: em vez de depender só de prompts, o Strand usa hooks no ciclo de vida do agente. BeforeToolCallEvent valida antes de executar, AfterToolCallEvent aplica steering com feedback estruturado. Isso permite que o agente se recupere de qualquer erro, atingindo 100% de acurácia contra 82% do prompt engineering tradicional."

---

## SLIDE 4: Features & Arquitetura (60s)
**Título:** Arquitetura Production-Ready

**Conteúdo em 3 colunas:**

**🔧 Core Features**
- Agent Loop com tool calling
- Multi-agent (Agent-as-Tool, Swarm)
- MCP para knowledge grounding
- Structured Output (Pydantic/Zod)

**📊 Observabilidade**
- Trace automático de decisões
- OpenTelemetry integration
- Atributos para monitoring
- AWS native (Bedrock, OpenSearch)

**🎛️ Context Management**
- SummarizingConversationManager
- SlidingWindowConversationManager
- Guardrails & Policies
- Human-in-the-loop interrupts

**O que dizer:**
> "A arquitetura é completa: agent loop com tool calling, orquestração multi-agent, grounding via MCP, e outputs estruturados. Observabilidade é built-in com traces automáticos e OpenTelemetry. O gerenciamento de contexto inclui summarization e sliding window, com guardrails e interrupts para aprovação humana em ações sensíveis."

---

## SLIDE 5: Benefícios (45s)
**Título:** Impacto em Produção

**Casos Reais:**

**⚡ Velocidade de Deploy**
- Eightcap: produção em **10 dias**

**💰 Economia**
- Eightcap: **$5M savings**
- MTTR: 30 min → **45 segundos**

**🎯 Acurácia**
- 100% com steering
- vs. 82.5% prompt-only

**🔄 Flexibilidade**
- Multi-model (Claude, Bedrock, etc.)
- Zero vendor lock-in
- Deploy: Lambda, EKS, Fargate, Docker

**O que dizer:**
> "Os benefícios são concretos: Eightcap chegou em produção em 10 dias, economizou 5 milhões de dólares reduzindo MTTR de 30 minutos para 45 segundos, e alcançou 100% de acurácia. O framework é agnóstico a modelo e infraestrutura, rodando em Lambda, Kubernetes, ou on-premise."

---

## SLIDE 6: Tradeoffs & Quando Usar (40s)
**Título:** Tradeoffs e Decisões

**Tradeoffs:**

**✅ Use quando:**
- Precisa agentes em produção (não protótipos)
- Requer observabilidade e controle
- Ações sensíveis precisam validação
- Multi-agent orchestration
- Enterprise: compliance, auditoria

**⚠️ Considere alternativas se:**
- Protótipo rápido sem produção
- Single-shot LLM calls simples
- Já tem infra custom bem estabelecida
- Time pequeno sem expertise Python/TS

**Overhead:**
- Curva de aprendizado de hooks/steering
- Mais abstração que LLM direto

**O que dizer:**
> "Use Strand quando precisa de agentes confiáveis em produção, com observabilidade, validação e orquestração. Evite se está apenas prototipando ou fazendo calls LLM simples. O tradeoff é uma curva de aprendizado de hooks e steering, mas isso compensa pela robustez e controle."

---

## SLIDE 7: Call to Action (20s)
**Título:** Próximos Passos

**Conteúdo:**
- 🌐 **strandsagents.com**
- 📦 GitHub: 6.200+ stars
- 📚 Docs completa com exemplos
- 🚀 Python & TypeScript SDKs

**Use Cases:**
- Workflow automation
- Support assistants
- Research agents
- Operations & security

**O que dizer:**
> "Strand Agents está pronto para produção: visite strandsagents.com, explore os SDKs Python e TypeScript, e veja exemplos de workflow automation, assistentes de suporte, research agents e operações. O código é open-source e a comunidade está ativa."

---

## ⏱️ TIMING TOTAL: 5 minutos

- Slide 1: 30s
- Slide 2: 45s
- Slide 3: 60s (inovação - mais tempo)
- Slide 4: 60s (arquitetura - detalhes técnicos)
- Slide 5: 45s
- Slide 6: 40s
- Slide 7: 20s

**TOTAL: 5min 20s** (buffer de 20s para perguntas ou ajustes)

---

## 💡 DICAS DE APRESENTAÇÃO

### Antes:
1. **Pratique o timing** - cada slide tem seu tempo definido
2. **Prepare demo?** - Se tiver 30s extras, mostre código de 3 linhas vs 40
3. **Conheça o público** - Se for mais acadêmico, enfatize benchmarks; se empresarial, enfatize ROI

### Durante:
1. **Slide 3 é crucial** - Steering é o diferencial, dedique tempo aqui
2. **Use exemplos** - "adicione WHERE clause" é concreto, melhor que abstrato
3. **Mostre números** - 100% vs 82.5%, $5M, 10 dias - são impactantes

### Recursos visuais sugeridos:
- Slide 2: Diagrama antes/depois
- Slide 3: Flow do lifecycle com hooks
- Slide 4: Arquitetura em blocos
- Slide 5: Gráfico de barras (acurácia) + timeline (MTTR)

---

## 📋 CHECKLIST PRÉ-APRESENTAÇÃO

- [ ] Testar timing (cronômetro)
- [ ] Verificar slides estão legíveis
- [ ] Preparar resposta: "Como comparar com LangChain/AutoGPT?"
- [ ] Backup: ter URL do site aberta
- [ ] Ter exemplo de código (3 linhas setup) pronto se perguntarem

---

## 🎤 SCRIPT ALTERNATIVO CONDENSADO (se precisar encurtar)

Se precisar reduzir para exatos 5min, corte:
- Slide 6 (Tradeoffs) → mencionar brevemente no Slide 5
- Reduzir Slide 4 de 60s para 40s (focar só em core features)
