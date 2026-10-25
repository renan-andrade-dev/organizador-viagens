# Organizador de Viagens

Site pessoal para eu e minha namorada organizarmos nossas experiências juntos: as **viagens** que já fizemos e as que queremos fazer, os **rolês** que queremos conhecer em São Paulo (restaurantes, bares, parques, trilhas) e os **eventos** que não queremos perder (exposições, peças, shows).

> 🚧 **Status:** em desenvolvimento. Design aprovado; tela inicial pronta com dados de exemplo (modo claro e escuro).

## Funcionalidades planejadas

- Viagens, rolês e eventos com status **Quero ir → Planejado → Feito**
- Mapa com três visões: **Brasil**, **Mundo** e **São Paulo**
- Contagem regressiva para a próxima viagem
- Roteiro dia a dia, checklist de mala e orçamento planejado × real
- Galeria de fotos por lugar
- Roleta para sortear o próximo destino ou rolê
- Avaliação do casal nos rolês e "o que achamos" nas viagens
- Retrospectiva do ano

## Stack prevista

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js 16 (React), Tailwind CSS v4, mobile-first, PWA |
| Hospedagem | Vercel |
| Banco, login e fotos | Supabase |

## Rodando localmente

```bash
npm install
npm run dev
```

Abre em http://localhost:3000.

## Estrutura

- `src/app/`: páginas e tokens de cor (claro/escuro)
- `src/components/`: componentes visuais
- `src/lib/`: tipos, dados de exemplo e utilitários

- `design/`: prompts, síntese de referências e decisões de design
- `CLAUDE.md`: contexto completo do projeto e histórico de decisões
