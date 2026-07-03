# 🍳 Painel KDS Multimarca - Grupo Bode do Nô

Um sistema de KDS (Kitchen Display System) de alta performance projetado para cozinhas centralizadas (Dark Kitchens) que operam múltiplas marcas simultaneamente em um único fluxo de produção.

🔗 **[Acesse a demonstração ao vivo aqui](https://painel-operacional-8ry8u2obk-ayshame.vercel.app)**

## 🚀 O Desafio de Negócio
Operar três marcas distintas (Nordestina, Hamburgueria e Italiana) em uma mesma cozinha exige um controle rigoroso para evitar gargalos. O painel unifica pedidos de múltiplos canais (Mesa, iFood, App Próprio) e gerencia o SLA visualmente para garantir que nenhum prato atrase.

## ✨ Funcionalidades Chave
* **Arquitetura Multimarca:** Filtros em tempo real com contadores dinâmicos para cada bandeira do grupo.
* **Monitoramento Ativo de SLA:** Alertas visuais (`animate-pulse` e mudança de cor para vermelho) baseados no tempo decorrido vs. meta estipulada (20 min).
* **Fluxo Kanban Operacional:** Transição rápida de estados (Recebido ➔ Em Preparo ➔ Pronto) com um único clique.
* **Observações Críticas em Destaque:** Alertas de restrições alimentares ou observações de clientes com alta visibilidade.
* **Telemetria de Produto (Simulada):** Integração mockada com PostHog para rastreabilidade do ciclo de vida do pedido na cozinha (métricas de eficiência).

## 🛠️ Tecnologias Utilizadas
* **Next.js 14** (App Router & Client Components)
* **React** (Hooks de Estado e Efeitos de Tempo)
* **Tailwind CSS** (Interface Responsiva e Estados de Alerta Dinâmicos)
* **Lucide React** (Pacote de Ícones Modernos)
* **TypeScript** (Tipagem estrita para segurança de dados dos pedidos)
*se it.
