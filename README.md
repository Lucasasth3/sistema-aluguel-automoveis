# Sistema Web de Aluguel de Automóveis

Projeto acadêmico de gestão de pedidos de aluguel de automóveis.

## Estado atual

Servidor Express com HTML, CSS e JavaScript, conexão com MongoDB e cadastro, consulta, edição e exclusão de clientes com até três vínculos empregatícios. Cadastro de usuários, login, logout, restrições por perfil e cadastro completo de agentes e automóveis, pedidos de aluguel por clientes e avaliação financeira por agentes implementados.

## Estrutura

```text
src/
  config/
  controllers/
  models/
  routes/
  views/
public/
  css/
  js/
docs/
  uml/
```

## Documentação

- [Histórias de usuário](docs/historias-usuario.md)

## Modelos UML por sprint

| Sprint | Casos de uso | Classes | Pacotes | Componentes |
| --- | --- | --- | --- | --- |
| 1 — Planejamento inicial | [Imagem](docs/uml/sprint-1/casos-de-uso.png) | [Imagem](docs/uml/sprint-1/classes.png) | [Imagem](docs/uml/sprint-1/pacotes.png) | Não solicitado nesta sprint |
| 2 — Primeiro incremento | [Imagem](docs/uml/sprint-2/casos-de-uso.png) | [Imagem](docs/uml/sprint-2/classes.png) | [Imagem](docs/uml/sprint-2/pacotes.png) | [Imagem](docs/uml/sprint-2/componentes.png) |
| 3 — Sistema consolidado | [Imagem](docs/uml/sprint-3/casos-de-uso.png) | [Imagem](docs/uml/sprint-3/classes.png) | [Imagem](docs/uml/sprint-3/pacotes.png) | [Imagem](docs/uml/sprint-3/componentes.png) |

As imagens da Sprint 1 foram preservadas como planejamento inicial. As versões da Sprint 2 foram reconstruídas a partir do código do commit `6658fce`, que conclui o CRUD de clientes antes da autenticação. A Sprint 3 representa a implementação consolidada até o commit `7e930bc`, com crédito, avaliação financeira e execução.

Na versão final, os nomes dos atributos correspondem aos schemas do Mongoose. Empregadores e rendimentos são incorporados ao cliente; a avaliação é incorporada ao pedido. O proprietário do automóvel usa uma referência para cliente ou agente. O contrato de crédito referencia o pedido e um agente do tipo banco.

Os diagramas de componentes mostram a comunicação HTTP/JSON, o controle de acesso, os controllers, os modelos e o MongoDB. O histórico de commits e as pastas de cada sprint permitem comparar o primeiro incremento com a solução consolidada.

## Executar localmente

Copie `.env.example` para `.env` e preencha `MONGODB_URI` com a URI do MongoDB Atlas, incluindo o nome do banco. O arquivo `.env` não deve ser versionado.

Instale as dependências e inicie o servidor:

```bash
npm ci
npm run dev
```

Acesse http://localhost:3000. Para executar sem reinício automático, use `npm start`.

O servidor só começa a receber requisições depois de conectar ao banco. Se a conexão falhar, confira a URI, o usuário do banco e o acesso de rede no Atlas.

## Organização MVC

- `src/models`: dados e validações do Mongoose.
- `src/controllers`: tratamento das requisições.
- `src/views`: páginas HTML.
- `src/routes`: endereços da aplicação.
- `public/css` e `public/js`: estilos e JavaScript do navegador.

O Express entrega as páginas HTML. O formulário usa `fetch` para enviar JSON ao controller, que valida e grava o cliente no MongoDB.

## Cadastro de clientes

Acesse http://localhost:3000/clientes/novo para cadastrar um cliente.

## Consulta de clientes

Acesse http://localhost:3000/clientes para ver a lista em ordem alfabética. O link **Ver dados** abre os dados pessoais e os vínculos empregatícios do cliente, com os rendimentos em reais.

As páginas HTML usam `GET /api/clientes` para a lista e `GET /api/clientes/:id` para os detalhes. Um identificador inválido recebe HTTP 400; um cliente inexistente recebe HTTP 404. A lista exibe uma mensagem quando não há cadastros.

As rotas de clientes exigem autenticação. Clientes acessam somente o próprio cadastro; agentes podem gerenciar todos os clientes.

## Edição de clientes

Abra os dados de um cliente e clique em **Editar cliente**. O formulário carrega as informações existentes e envia as alterações por `PUT /api/clientes/:id`. É possível alterar os dados pessoais e incluir, modificar ou remover vínculos, respeitando o máximo de três.

As mesmas validações do cadastro são aplicadas antes da gravação. Em caso de erro, o formulário mantém os dados preenchidos e o registro no banco permanece inalterado.

## Exclusão de clientes

Nos dados do cliente, clique em **Excluir cliente** e confirme a exclusão. Ao cancelar a confirmação, o registro é preservado. Após excluir, o sistema retorna à lista. A operação usa `DELETE /api/clientes/:id` e remove definitivamente o cadastro do MongoDB.

## Usuários e acesso

Em `/cadastro`, informe nome, e-mail, senha de 8 a 128 caracteres e perfil cliente ou agente. Depois, entre em `/entrar`. Nesta aplicação acadêmica, o perfil é escolhido no cadastro, sem painel administrativo. A empresa ou banco representado é identificado em **Dados do agente**.

Ao entrar como cliente, preencha seus dados em **Cadastrar cliente**. Cada conta de cliente pode ter apenas um cadastro pessoal. Os cadastros anteriores à autenticação permanecem disponíveis para os agentes, pois ainda não estão associados a uma conta.

Senhas são armazenadas com salt aleatório e hash scrypt. As sessões ficam no MongoDB, com duração de oito horas. O cookie é HttpOnly e SameSite Strict; em produção exige HTTPS. O botão **Sair** fica na página inicial.

Defina `SESSION_SECRET` no `.env` com um valor aleatório de pelo menos 32 caracteres. Para gerar um valor, execute:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Tecnologias: Node.js, Express, HTML, CSS, JavaScript, Mongoose, MongoDB, express-session e connect-mongo. As funções de hash usam o módulo nativo `node:crypto`.

## Agentes

Entre com perfil **agente** e abra **Dados do agente** na página inicial, ou acesse `/agentes`. Informe nome, CNPJ, endereço e tipo **empresa** ou **banco**. O CNPJ aceita pontuação e é armazenado com 14 dígitos; não há consulta externa nem validação dos dígitos verificadores.

O cadastro da instituição fica associado à conta conectada. É possível consultar, editar e excluir os próprios dados; clientes não têm acesso a essas operações. Excluir a instituição mantém a conta de usuário. A identificação como banco será usada na concessão de crédito.

## Automóveis

Acesse `/automoveis` para consultar os veículos. Agentes também podem cadastrar, editar e excluir automóveis. O cadastro contém marca, modelo, ano, placa, matrícula ou identificador e proprietário atual. Placa e identificador não podem ser repetidos; a placa é armazenada em maiúsculas, sem espaços ou hífen.

O proprietário deve existir no cadastro de clientes ou de agentes. A referência identifica o cliente, a empresa ou o banco pelo nome, sem copiar os dados pessoais para o automóvel. Para excluir um proprietário que possui veículos, primeiro transfira a propriedade ou exclua os automóveis vinculados.

## Pedidos de aluguel

Entre como cliente, complete seus dados pessoais e acesse **Meus pedidos** na página inicial, ou `/pedidos`. Para solicitar um aluguel, escolha um automóvel e informe início e fim do período. O fim pode ser igual ou posterior ao início. A data de criação e o cliente solicitante são definidos pelo servidor.

O status inicial **Pendente** significa aguardando análise. O cliente pode consultar apenas seus próprios pedidos, editar o automóvel ou período enquanto o pedido estiver pendente e cancelar uma solicitação. Um pedido cancelado permanece na consulta, não pode ser editado nem retornar à análise por uma alteração do cliente. Datas e status aparecem na lista e nos detalhes.

Clientes e automóveis com pedidos associados não podem ser excluídos, para preservar as referências. Contratos de crédito opcionais são gerenciados por bancos.

## Avaliação financeira

Entre como agente, complete **Dados do agente** e abra **Avaliar pedidos**, ou `/avaliacoes`. A lista começa pelos pedidos pendentes. Em **Minhas avaliações**, o agente acompanha os pedidos que analisou e seus status. Em **Analisar pedido**, consulte os dados do cliente, seus empregadores e rendimentos, o automóvel e o período solicitado. Selecione **Aprovado** ou **Reprovado** e informe a justificativa.

O servidor registra a instituição responsável, a data da análise e o parecer, atualizando o status do pedido na mesma operação. A decisão é feita pelo agente; não há aprovação automática por faixa de renda. Pedidos cancelados ou já avaliados não podem receber outra avaliação.

O cliente acompanha o parecer e a justificativa nos detalhes do próprio pedido. O agente responsável pode reabrir a avaliação em **Minhas avaliações**. O cadastro de um agente com avaliações registradas não pode ser excluído, preservando a identificação do responsável.

## Execução do contrato

Em **Avaliar pedidos**, selecione **Minhas avaliações**, abra um pedido aprovado e clique em **Confirmar execução do contrato**. Somente o agente responsável pela avaliação pode confirmar. A operação mantém o parecer, a justificativa e o responsável, mudando o status de **Aprovado** para **Contrato em execução**.

Pedidos pendentes, reprovados ou cancelados não podem entrar em execução. Repetir a confirmação também é bloqueado. O cliente vê o novo status nos detalhes e na lista dos próprios pedidos. O contrato de crédito é opcional e não é exigido para confirmar a execução.

## Contratos de crédito

Entre com um agente cadastrado como **banco** e abra **Contratos de crédito** na página inicial, ou `/creditos`. O banco pode cadastrar, consultar, editar e excluir seus contratos. Empresas e clientes não podem conceder crédito. O cliente consulta o financiamento nos detalhes do próprio pedido.

Cada contrato está associado a um pedido aprovado ou em execução e ao banco conectado. O banco é definido pelo servidor. Cada pedido pode ter um contrato de crédito; o financiamento é opcional e não é necessário para colocar o aluguel em execução. Na edição, o pedido e o banco permanecem os mesmos.

Os dados do crédito são **valor financiado positivo**, **prazo em meses inteiros** e situação **Ativo**, **Quitado** ou **Cancelado**. A situação financeira é mantida pelo banco: cancelar o pedido de aluguel não altera automaticamente o contrato de crédito. Excluir o crédito não apaga nem muda o status do pedido.

Um banco com contratos associados não pode ser excluído nem transformado em empresa. A implementação registra os dados do financiamento, sem processamento de pagamentos ou cálculo de juros.
