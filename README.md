# Organizador de Viagens

Um diário a dois. Site privado que eu e minha namorada usamos para guardar o que queremos fazer, o que já está marcado e o que já vivemos: **viagens**, **rolês** em São Paulo (restaurantes, bares, parques), **eventos** (shows, exposições) e **esportes**.

Cada item passa por três estados, **Quero ir → Planejado → Feito**, e no fim vira memória: fotos, o texto de cada um e, nos rolês, a nota de cada um.

![Tela inicial no computador](docs/prints/inicio-computador-claro.png)

> As telas acima e abaixo usam **dados fictícios**. O site de verdade exige login e só nós dois temos conta.

## Telas

<table>
  <tr>
    <td align="center"><img src="docs/prints/inicio-celular-claro.png" width="250" alt="Tela inicial no celular, modo claro"><br><sub>Início: próximo compromisso, atalhos e o que vem aí</sub></td>
    <td align="center"><img src="docs/prints/inicio-celular-escuro.png" width="250" alt="Tela inicial no celular, modo escuro"><br><sub>O mesmo, no modo escuro</sub></td>
    <td align="center"><img src="docs/prints/novo-celular-claro.png" width="250" alt="Formulário de novo item"><br><sub>Cadastro rápido: tipo, nome e status bastam</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/prints/viagem-celular-claro.png" width="250" alt="Detalhe de uma viagem planejada"><br><sub>Viagem planejada: mala, roteiro dia a dia e orçamento</sub></td>
    <td align="center"><img src="docs/prints/role-celular-escuro.png" width="250" alt="Detalhe de um rolê feito"><br><sub>Rolê feito: a nota e o texto de cada um, fotos e links</sub></td>
    <td align="center"><img src="docs/prints/esporte-celular-claro.png" width="250" alt="Detalhe de um esporte com treinos"><br><sub>Esporte: registro de treinos, só do que já aconteceu</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/prints/lista-celular-claro.png" width="250" alt="Nossa lista filtrada por viagens"><br><sub>Nossa lista: tudo o que guardamos, por tipo, status e busca</sub></td>
    <td align="center"><img src="docs/prints/memorias-celular-claro.png" width="250" alt="Memórias, aba Diário"><br><sub>Memórias: o diário de cada um e as fotos</sub></td>
    <td></td>
  </tr>
</table>

### Mapa

Três visões (Brasil, Mundo e São Paulo) com voo animado entre elas. Os estados e países visitados ficam pintados, as viagens ganham rotas pontilhadas saindo de casa e cada item é um pin com a própria foto. De perto, entram as ruas.

![Mapa do Brasil no modo escuro](docs/prints/mapa-computador-escuro.png)

<p align="center"><img src="docs/prints/mapa-celular-sp.png" width="250" alt="Mapa de ruas em São Paulo, no celular"></p>

## O que o site faz

- **Quatro tipos de item** num modelo só (viagem, rolê, evento, esporte), o que permite listar, filtrar e mapear tudo junto.
- **Cadastro rápido**: tipo, nome e status bastam; o resto fica em "Mais detalhes". A busca de lugar preenche bairro, cidade, estado e a posição no mapa.
- **Início** com o próximo compromisso em contagem regressiva ou, sem nada marcado, uma lembrança do que já fizemos; atalhos para guardar cada tipo de ideia, uma sugestão da lista e os próximos planos.
- **Nossa lista**: o centro de controle, com tudo separado por tipo (com contagem), filtro de status, busca por nome ou lugar e ordenação. Os filtros ficam no endereço da página.
- **Planejamento de viagem**: checklist de mala, roteiro dia a dia e orçamento previsto × gasto por categoria.
- **Memórias**: fotos por item, o texto de cada um e nota em estrelas nos rolês. A opinião do outro só aparece depois que você registra a sua, para um não influenciar o outro.
- **Memórias**: o diário (tudo o que já foi feito, agrupado por ano) e as fotos, numa aba só.
- **Treinos**: nos esportes, registro do que já aconteceu (quando, quem, tempo, distância). Sem agenda, meta ou sequência de dias: nada fica pendente.
- **Modo claro e escuro com personalidades próprias**: o claro delicado, em creme e tons pastel; o escuro neutro e sóbrio, em grafite e areia. Segue o sistema ou alterna por botão. O sistema visual está em [`DESIGN.md`](DESIGN.md).
- **Instalável** na tela inicial do celular (PWA).

## Stack

| Camada | Tecnologia |
|---|---|
| Aplicação | Next.js 16 (App Router, Server Components e Server Actions), React 19, TypeScript |
| Estilo | Tailwind CSS v4, com as cores em tokens (variáveis CSS) para os dois temas |
| Banco, login e arquivos | Supabase (Postgres com Row Level Security, Auth e Storage) |
| Mapa | MapLibre GL, com contornos próprios (IBGE e Natural Earth) e ruas do OpenFreeMap |
| Hospedagem | Vercel |

Tudo roda nos planos gratuitos. Não há chave paga de mapa, de busca ou de imagem.

## Decisões de projeto

**Privacidade em camadas.** O site inteiro exige login (um `proxy`, o antigo middleware, barra quem não tem sessão). Por baixo, todas as tabelas têm Row Level Security: só quem está na tabela de membros lê ou grava, então mesmo uma requisição direta ao banco, com a chave pública, não devolve nada. O cadastro de novas contas é desligado.

**Fotos sem link público.** O bucket é privado e não uso links assinados. Uma rota do próprio site (`/foto/...`) baixa a imagem com a sessão de quem pede e a devolve com cache privado. O endereço de uma foto só abre no navegador de quem está logado.

**Compressão no aparelho.** Antes do envio, a foto é redesenhada num canvas em dois tamanhos (até 1600 px e uma miniatura de 480 px). Isso mantém o uso dentro do 1 GB gratuito e, como efeito colateral desejado, descarta os metadados embutidos pelo celular (GPS, modelo, data).

**Mapa com identidade própria.** Em vez de um mapa de ruas pronto, o mapa desenha contornos (estados do IBGE, países do Natural Earth) com as cores do site, lidas dos mesmos tokens CSS dos temas. As ruas (tiles vetoriais do OpenFreeMap) entram só de perto e seguem a mesma paleta.

**Busca de lugar sem chave.** Viagens buscam no Nominatim, que acerta cidades e regiões; rolês e eventos buscam no Photon, que acha restaurantes e bares e aceita preferência por uma região. Um serve de reserva para o outro.

**Capa automática.** Viagens e esportes nascem com uma foto da Wikipedia (do lugar ou da modalidade), que fica como capa até o casal escolher uma foto própria. Só o endereço da imagem é guardado.

**Calendário próprio.** Os seletores nativos de data mudam de cara a cada navegador. O site tem um calendário próprio, com escolha de período (ida e volta) num toque duplo, que funciona igual no celular, no computador e dentro de janelas.

**Keep-alive.** O plano gratuito do Supabase pausa projetos parados. Uma rotina diária da Vercel chama uma função mínima do banco, protegida por segredo, para isso não acontecer.

## Rodando localmente

Pré-requisitos: Node.js 20 ou mais novo e um projeto no [Supabase](https://supabase.com).

1. **Banco.** No SQL Editor do Supabase, rode os arquivos de `supabase/migrations/` em ordem (`0001` a `0007`). Eles criam as tabelas, as regras de acesso e o bucket de fotos.
2. **Contas.** Em Authentication, crie os usuários, desligue o cadastro público e inclua cada um na tabela `membros`.
3. **Variáveis.** Copie `.env.example` para `.env.local` e preencha com o endereço do projeto e a chave *publishable*.
4. **Aplicação.**

```bash
npm install
npm run dev
```

Abre em http://localhost:3000.

Os nomes do casal estão em `src/lib/casal.ts`, e o ponto de partida das rotas do mapa em `src/lib/mapa.ts`.

## Estrutura

- `src/app/`: rotas (páginas, a rota das fotos e o keep-alive) e `globals.css`, com os tokens de cor
- `src/components/`: componentes de tela; `mapa/` reúne o mapa interativo e o estilo
- `src/lib/`: leitura do banco (`dados.ts`), Server Actions (`*-acoes.ts`), tipos e utilitários
- `supabase/migrations/`: o banco, em SQL
- `scripts/`: geração dos contornos do mapa a partir do IBGE e do Natural Earth
- `design/`: referências e decisões de design
- `docs/prints/`: as telas deste README

## Créditos

- Contornos: [IBGE](https://servicodados.ibge.gov.br/api/docs/malhas) e [Natural Earth](https://www.naturalearthdata.com/)
- Ruas e busca de lugares: [OpenStreetMap](https://www.openstreetmap.org/copyright), via [OpenFreeMap](https://openfreemap.org/), Nominatim e Photon
- Fotos de lugares e modalidades, inclusive as dos prints acima: [Wikimedia Commons](https://commons.wikimedia.org/), sob as licenças de cada imagem

## Licença

O código está sob a [licença MIT](LICENSE). As fotos dos prints e os dados de mapa seguem as licenças das suas fontes, listadas nos créditos.
