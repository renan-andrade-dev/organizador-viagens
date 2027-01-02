# Sistema visual

O site tem **um produto e dois temas com personalidades diferentes**, escolhidos por aparelho:

- **Claro**: delicado e acolhedor. Creme, superfícies brancas, tons pastel e rosa-framboesa nos textos de destaque.
- **Escuro**: neutro e sóbrio. Grafite, um único acento areia e nenhum rosa.

A estrutura, a tipografia e as formas são as mesmas nos dois. Muda só a cor e a quantidade de enfeite.

Todas as cores são tokens em `src/app/globals.css` (`:root` para o claro, `[data-theme="dark"]` para o escuro), expostos ao Tailwind via `@theme inline`. Nenhum componente deve usar cor fixa.

## Cores

| Papel | Claro | Escuro |
|---|---|---|
| Fundo (`--bg`) | `#FFFDF9` | `#16151A` |
| Superfície (`--surface`) | `#FFFFFF` | `#1F1E23` |
| Texto (`--ink` / `--ink-2`) | `#4A3A40` / `#6E5A61` | `#ECEAE6` / `#BAB6B0` |
| Botão principal (`--primary`) | café `#5C4B51` | `#ECEAE6` |
| Links e textos de destaque (`--link`) | framboesa `#A8326C` | areia `#D9CBB8` |
| Nome na saudação e "&" da marca (`--nome`) | vinho `#7A2443` | areia |
| Botão + e selo (`--accent`) | rosa `#E89BB0` | areia |

**Regra do claro: rosa como fundo, framboesa como texto.** Rosa claro sobre creme não tem leitura. Texto sobre fundo rosa claro usa `#B23873`.

### Os quatro tipos

Cada tipo tem fundo pastel e texto escuro do mesmo tom (contraste AA). No escuro viram tons apagados, só no ícone e na etiqueta.

| Tipo | Fundo | Texto |
|---|---|---|
| Viagem | `#FCE6EE` | `#B23873` |
| Rolê | `#CBE5D3` | `#2F5E41` |
| Evento | `#DAD5F8` | `#4A3B8C` |
| Esporte | `#FFD6B8` | `#853B0E` |

## Tipografia

- **Playfair Display** nos títulos e números. O nome na saudação e o "&" da marca vão em itálico.
- **Nunito** na interface e nos textos.

## Forma

- Cartões com cantos de 16 a 24 px; botões, abas e filtros em pílula.
- Bordas de 1 px.
- Sombra difusa levemente rosada **só no claro**; no escuro, separação por superfície.
- Nada de traço decorativo acima de títulos.

## Assinaturas

- **Logo coração-rota** (`src/components/logo.tsx`): um coração de linha única que, do lado direito, vira a rota pontilhada de um avião, com R&I dentro.
  - Claro: café com "&" terracota `#C98B7A`.
  - Escuro: areia.
  - Abaixo de ~60 px sai sem o avião e com traço mais grosso.
- **Selo "N dias"** da contagem regressiva.
- **Florzinhas** nos estados visitados, só no mapa claro. São sutis: um tom acima do preenchimento, mais visíveis de perto.

## Início

O destaque é sempre uma foto grande com o texto por cima, e a tela nunca fica vazia:

1. Há algo marcado: próximo compromisso, com o selo da contagem.
2. Nada marcado: uma lembrança do que já foi feito, sorteada a cada visita.
3. Nada feito ainda: uma ideia da lista.

Abaixo, os atalhos coloridos dos quatro tipos. "Em breve" só aparece quando há algo além do destaque. A rota pontilhada no topo é só do modo claro.

## Mapa

- **Claro**: mar lavanda `#D6D2EF`, Brasil creme `#FFFAF4`, divisas `#B9A3AD` e estados visitados em rosa, que clareia ao aproximar.
- **Escuro**: tons de grafite, com os visitados um tom acima.

## Navegação

- **Celular**: barra inferior com rótulo em todos os itens: Início · Nossa lista · + Novo · Mapa · Memórias.
- **Computador**: menu lateral com os mesmos itens, mais Conta e Sair.

**Nossa lista** é o centro de controle: tipos com contagem, busca, status e ordenação, com os filtros no endereço da página.

## Movimento

- Deslize curto na troca de abas e filtros.
- Aperto de 0,97 no toque dos botões.
- No celular, a janela sobe de baixo; no computador, abre com leve zoom.
- Com "reduzir movimento" ligado, tudo vira só esmaecimento.
