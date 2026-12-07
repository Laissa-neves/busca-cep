# Busca CEP

Consulta de endereço por CEP, busca do CEP pelo nome da rua e cadastro de endereços com preenchimento automático. Usa a API pública do [ViaCEP](https://viacep.com.br) e, quando ela falha, a [BrasilAPI](https://brasilapi.com.br).

É um projeto de estudo, feito para exercitar o que mais aparece em telas de cadastro: máscara, validação, estados de carregamento e erro, cache e acessibilidade.

## Demonstração

Link: [busca-cep-laissa.vercel.app](https://busca-cep-laissa.vercel.app)

| Consulta por CEP | Busca por endereço |
|---|---|
| ![Consulta por CEP com o endereço encontrado, favoritos e histórico](docs/screenshots/consulta-cep.png) | ![Busca por UF, cidade e logradouro com a lista de resultados](docs/screenshots/busca-por-endereco.png) |

| Cadastro de endereço | No celular |
|---|---|
| ![Formulário preenchido pelo CEP, com o foco no campo número](docs/screenshots/cadastro-endereco.png) | <img src="docs/screenshots/celular.png" alt="Consulta por CEP em tela de celular" width="280"> |

## O que faz

- **Consulta por CEP**: campo com máscara `00000-000` e validação. O resultado mostra logradouro, complemento, bairro, cidade e UF.
- **Busca inversa**: informa UF, cidade e parte do logradouro (mínimo de 3 caracteres) e recebe a lista de CEPs. Clicar em um CEP da lista abre a consulta dele.
- **Um visual para cada estado**: carregando, CEP inexistente, erro e sem conexão têm mensagem, cor e ícone próprios.
- **Segunda fonte**: se o ViaCEP cair, a consulta é refeita na BrasilAPI e a tela informa de onde veio o endereço.
- **Histórico e favoritos**: as 10 últimas consultas e os endereços marcados com a estrela ficam no `localStorage`. Dá para consultar de novo com um clique, remover um item ou limpar a lista.
- **Cadastro de endereço**: ao completar o CEP, logradouro, bairro, cidade e UF são preenchidos e o foco vai para o número. Os endereços salvos também ficam no `localStorage`.
- **Acessibilidade**: labels em todos os campos, erros ligados ao campo por `aria-describedby` e `aria-invalid`, resultados anunciados por `aria-live`, abas navegáveis pelas setas, foco visível e link para pular ao conteúdo.

## Stack

React, TypeScript, Vite, Tailwind CSS, TanStack Query, React Hook Form, Zod, Vitest, Testing Library, MSW, Oxlint e GitHub Actions.

Duas regras valem para o projeto inteiro:

- Todo formulário usa React Hook Form com Zod. Os schemas ficam em `src/schemas/` e os tipos saem deles com `z.infer`.
- Toda busca de dados passa pelo TanStack Query.

## Como rodar

Precisa de Node 22.

```bash
npm install
npm run dev
```

A aplicação abre em `http://localhost:5173`. Não há variáveis de ambiente nem chave de API.

Para gerar e conferir a versão de produção:

```bash
npm run build
npm run preview
```

## Como está organizado

```
src/
  schemas/      schemas Zod dos formulários, das respostas das APIs e do localStorage
  services/     chamadas ao ViaCEP e à BrasilAPI, e a consulta com troca de fonte
  hooks/        consultas com TanStack Query, histórico, favoritos e endereços salvos
  components/   as três abas, as listas laterais e os campos de formulário
  lib/          máscara de CEP, requisição com tempo limite, localStorage e formatação
  App.tsx       abas, layout e ligação entre consulta, histórico e favoritos
tests/          testes dos serviços e das telas, com as APIs simuladas pelo MSW
```

As duas APIs respondem em formatos diferentes. Cada serviço converte a resposta para o tipo `Address` (`src/schemas/address.ts`), que leva o campo `source` com a origem. O resto da aplicação só conhece esse tipo.

A consulta segue esta ordem, em `src/services/lookupCep.ts`:

1. Chama o ViaCEP. Se vier o endereço, acabou.
2. Se vier `{"erro": true}`, o CEP não existe. Isso é resposta válida, então a BrasilAPI não é chamada.
3. Se houver erro de rede, tempo esgotado (8 segundos), status 5xx ou corpo fora do formato, chama a BrasilAPI.
4. Se a BrasilAPI também falhar, a tela mostra o erro com o botão de tentar novamente.

## Decisões e limites

- **CEP inexistente não é erro de rede.** O ViaCEP devolve status 200 com `{"erro": true}`. O serviço transforma isso em um erro próprio (`CepNotFoundError`), e a tela usa essa diferença para mostrar o aviso certo e não acionar a segunda fonte.
- **Sem novas tentativas automáticas na consulta por CEP.** A troca de fonte já cumpre esse papel. A busca inversa só existe no ViaCEP, então tenta mais uma vez antes de mostrar o erro.
- **Cache de uma hora.** Endereço de CEP muda pouco. Repetir uma consulta na mesma sessão não gera requisição, e o formulário de cadastro aproveita o que a aba de consulta já buscou.
- **Offline pelo TanStack Query.** Sem conexão, a consulta fica em pausa e é feita quando a rede volta. O que já está em cache continua aparecendo.
- **O que vem do localStorage é validado.** Se o conteúdo estiver corrompido ou em formato antigo, a lista começa vazia em vez de quebrar a tela.
- **O preenchimento automático não trava os campos.** CEPs gerais de cidades pequenas vêm sem logradouro e sem bairro. Nesse caso o foco vai para o logradouro, e a pessoa completa o que falta.
- **A BrasilAPI não devolve complemento**, então esse campo fica vazio quando o endereço vem dela.
- **A busca inversa devolve no máximo 50 endereços**, limite do próprio ViaCEP, e não tem segunda fonte.
- **Sem backend.** Histórico, favoritos e endereços cadastrados ficam só no navegador e não acompanham a pessoa em outro aparelho.

## Testes

```bash
npm test
```

Os testes não acessam a internet. O MSW responde no lugar do ViaCEP e da BrasilAPI, o que permite simular cada caso: sucesso, CEP inexistente, queda do ViaCEP com resposta da BrasilAPI, tempo esgotado, falha das duas fontes e falta de conexão. Também cobrem a máscara e a validação do CEP, a busca inversa, o histórico, os favoritos, a leitura do `localStorage` e o formulário de cadastro (preenchimento automático, foco, validação e salvamento).

O lint roda com `npm run lint`. O GitHub Actions executa lint, build e testes a cada push na `main` e em cada pull request.
