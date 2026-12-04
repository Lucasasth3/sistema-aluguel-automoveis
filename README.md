# 🏷️ Sistema Web de Aluguel de Automóveis 🚗

> [!NOTE]
> Protótipo acadêmico para organizar clientes, automóveis, pedidos de aluguel e análise financeira em um único fluxo web.

Aplicação acadêmica para cadastrar clientes e automóveis, solicitar aluguéis e acompanhar a análise financeira dos pedidos. Desenvolvida para o Trabalho Prático 2 — Aplicação Final, com Node.js, arquitetura MVC e MongoDB.

## 🚧 Status do Projeto

Versão `0.1.0`. O protótipo implementa cadastro e autenticação, os cadastros de clientes, agentes e automóveis, pedidos de aluguel, avaliação financeira, confirmação de execução e contratos de crédito opcionais.

A execução documentada é local. As limitações estão descritas em [Testes e limitações](#testes).

## 📚 Índice

- [Links Úteis](#links)
- [Sobre o Projeto](#sobre)
- [Funcionalidades Principais](#funcionalidades)
- [Tecnologias Utilizadas](#tecnologias)
- [Arquitetura e modelos UML](#arquitetura)
- [Instalação e Execução](#instalacao)
- [Deploy](#deploy)
- [Estrutura de Pastas](#estrutura)
- [Demonstração e dados de exemplo](#demonstracao)
- [Testes e limitações](#testes)
- [Documentações utilizadas](#documentacoes)
- [Autores](#autores)
- [Contribuição](#contribuicao)
- [Agradecimentos](#agradecimentos)
- [Licença](#licenca)

<a id="links"></a>
## 🔗 Links Úteis

- [Repositório no GitHub](https://github.com/Lucasasth3/sistema-aluguel-automoveis)
- [Histórias de usuário](docs/historias-usuario.md)
- [Diagrama de classes final](docs/uml/sprint-3/classes.png)
- Aplicação local: <http://localhost:3000>, após iniciar o servidor.

<a id="sobre"></a>
## 📝 Sobre o Projeto

O sistema reúne o fluxo de um pedido de aluguel: o cliente informa seus dados e escolhe um automóvel e um período; um agente consulta seus rendimentos, registra um parecer e acompanha o pedido. Quando aprovado, o agente responsável pode confirmar a execução do contrato. Um banco pode conceder crédito vinculado ao pedido, sem que o financiamento seja obrigatório para o aluguel.

O projeto foi organizado em três sprints, começando pela modelagem UML e pelo CRUD de clientes. Os demais cadastros e fluxos foram acrescentados à mesma estrutura MVC. A aplicação usa páginas HTML com JavaScript no navegador e persistência no MongoDB.

<a id="funcionalidades"></a>
## ✨ Funcionalidades Principais

| Área | Operações e acesso |
| --- | --- |
| Usuários | Criar conta, entrar e sair. Cada conta possui perfil cliente ou agente. |
| Clientes | Cadastrar, consultar, editar e excluir dados pessoais e até três vínculos empregatícios. Clientes acessam o próprio cadastro; agentes gerenciam os cadastros. |
| Agentes | Cadastrar, consultar, editar e excluir a própria instituição, identificada como empresa ou banco, com nome, CNPJ e endereço. |
| Automóveis | Consulta para usuários autenticados; cadastro, edição e exclusão por agentes. Marca, modelo, ano, placa, matrícula e proprietário identificado. |
| Pedidos | Cliente cria, consulta, edita enquanto pendente e cancela seus próprios pedidos. O servidor define o solicitante, a data de criação e o status inicial. |
| Avaliação financeira | Agente consulta pedidos pendentes, registra aprovação ou reprovação com justificativa e acompanha as próprias avaliações. |
| Execução | O agente responsável confirma a execução de um pedido aprovado, preservando a avaliação. |
| Crédito | Banco cadastra, consulta, edita e exclui seus contratos. O cliente visualiza o financiamento nos detalhes do próprio pedido. |

### Status dos pedidos

| Status | Significado |
| --- | --- |
| Pendente | Pedido criado e aguardando análise financeira. Corresponde ao estado “Em análise” sugerido no enunciado. |
| Aprovado | Pedido aprovado financeiramente pelo agente. |
| Reprovado | Pedido recusado na análise financeira. |
| Cancelado | Pedido cancelado pelo cliente. |
| Contrato em execução | Pedido aprovado cuja execução foi confirmada pelo agente responsável. |

### Regras de negócio

- As operações do sistema exigem autenticação, exceto o cadastro da conta e o login.
- O cliente pode consultar, editar e cancelar apenas seus próprios pedidos. A edição do automóvel ou período é permitida somente enquanto o pedido está pendente.
- Um cliente possui no máximo três vínculos, cada um com empregador e rendimento não negativo.
- O fim do aluguel deve ser igual ou posterior ao início.
- Apenas agentes avaliam pedidos. A análise registra instituição responsável, data, parecer e justificativa; um pedido cancelado ou já avaliado não recebe nova análise.
- Somente o agente que aprovou o pedido pode colocá-lo em execução. Pedidos pendentes, reprovados e cancelados não podem ser executados.
- O automóvel deve ter um proprietário existente: cliente, empresa ou banco. Placa e matrícula não podem se repetir.
- Clientes e automóveis com pedidos vinculados não podem ser excluídos. Proprietários com veículos também não podem ser excluídos.
- Cada pedido aprovado ou em execução pode ter um contrato de crédito opcional, concedido por um banco. O banco mantém apenas seus próprios contratos.
- O crédito registra valor financiado positivo, prazo em meses inteiros e situação Ativo, Quitado ou Cancelado. Na edição, o pedido e o banco não são alterados.
- Cancelar o pedido não altera automaticamente a situação financeira do crédito. Excluir o crédito mantém o pedido e seu status.
- Uma instituição com avaliações ou créditos vinculados não pode ser excluída; um banco com créditos não pode mudar seu tipo para empresa.

<a id="tecnologias"></a>
## 🛠 Tecnologias Utilizadas

### 💻 Front-end

| Camada | Tecnologia | Uso |
| --- | --- | --- |
| Interface | HTML, CSS e JavaScript | Páginas, estilos, formulários e consultas com `fetch`. |

### 🖥️ Back-end
| Servidor | Node.js 24.x | Execução do JavaScript no servidor; versão utilizada: 24.15.0. |
| HTTP | Express `^5.3.0` | Rotas, páginas estáticas, recebimento de JSON e respostas HTTP. |
| Persistência | MongoDB e Mongoose `^9.13.1` | Banco de documentos, schemas, validações e referências. |
| Sessões | express-session `^1.19.0` e connect-mongo `^6.0.0` | Autenticação por sessão persistida no MongoDB. |
| Configuração | dotenv `^18.0.10` | Leitura das variáveis do arquivo `.env`. |
| Senhas | `node:crypto` | Hash scrypt com salt aleatório. |

### ⚙️ Infraestrutura e versionamento
| Versionamento | Git e GitHub | Histórico do código e evolução dos modelos. |

As faixas de dependências estão em `package.json`; as versões resolvidas estão em `package-lock.json`. O comando `npm ci` instala as versões do lockfile. A interface não utiliza EJS nem um framework de front-end.

<a id="arquitetura"></a>
## 🏗 Arquitetura

A aplicação segue MVC:

- **Models:** schemas e validações do Mongoose para usuários, clientes, agentes, automóveis, pedidos e contratos de crédito.
- **Views:** páginas HTML em `src/views`, com estilos e scripts em `public`.
- **Controllers:** recebem as requisições, verificam regras de negócio, consultam os modelos e retornam as respostas.
- **Routes:** associam os endereços aos controllers e aos middlewares de autenticação e perfil.

O Express entrega a página HTML. O JavaScript do navegador envia e consulta dados em JSON por `fetch`; o controller verifica o acesso e os dados antes de chamar o modelo. O resultado retorna à interface, que atualiza as informações ou apresenta a mensagem de erro.

Os vínculos empregatícios ficam incorporados ao cliente, e a avaliação financeira fica incorporada ao pedido. Usuário, proprietário, cliente solicitante, automóvel e banco são associados por referências. Isso permite consultar os relacionamentos sem repetir os cadastros em cada documento.

As senhas são armazenadas como hashes scrypt com salt aleatório. As sessões ficam no MongoDB por até oito horas. O cookie é HttpOnly e SameSite Strict; com `NODE_ENV=production`, também exige HTTPS. As permissões são verificadas no servidor, além da apresentação das opções na interface.

### Modelos UML por sprint

| Sprint | Casos de uso | Classes | Pacotes | Componentes |
| --- | --- | --- | --- | --- |
| 1 — Planejamento inicial | [Imagem](docs/uml/sprint-1/casos-de-uso.png) | [Imagem](docs/uml/sprint-1/classes.png) | [Imagem](docs/uml/sprint-1/pacotes.png) | Não solicitado nesta sprint |
| 2 — Primeiro incremento | [Imagem](docs/uml/sprint-2/casos-de-uso.png) | [Imagem](docs/uml/sprint-2/classes.png) | [Imagem](docs/uml/sprint-2/pacotes.png) | [Imagem](docs/uml/sprint-2/componentes.png) |
| 3 — Sistema consolidado | [Imagem](docs/uml/sprint-3/casos-de-uso.png) | [Imagem](docs/uml/sprint-3/classes.png) | [Imagem](docs/uml/sprint-3/pacotes.png) | [Imagem](docs/uml/sprint-3/componentes.png) |

As imagens da Sprint 1 foram preservadas como planejamento inicial. As versões da Sprint 2 foram reconstruídas a partir do código do commit `6658fce`, que conclui o CRUD de clientes antes da autenticação. A Sprint 3 representa a implementação consolidada até o commit `7e930bc`, com crédito, avaliação financeira e execução.

Na versão final, os nomes dos atributos correspondem aos schemas do Mongoose. Empregadores e rendimentos são incorporados ao cliente; a avaliação é incorporada ao pedido. O proprietário do automóvel usa uma referência para cliente ou agente. O contrato de crédito referencia o pedido e um agente do tipo banco.

Os diagramas de componentes mostram a comunicação HTTP/JSON, o controle de acesso, os controllers, os modelos e o MongoDB. O histórico de commits e as pastas de cada sprint permitem comparar o primeiro incremento com a solução consolidada.

<a id="instalacao"></a>
## 🔧 Instalação e Execução

### Pré-requisitos

- Node.js 24.x e npm.
- Git, para clonar o repositório.
- MongoDB disponível e uma URI de conexão válida. O projeto utiliza MongoDB Atlas no desenvolvimento.

### 📦 Instalação das dependências

```bash
git clone https://github.com/Lucasasth3/sistema-aluguel-automoveis.git
cd sistema-aluguel-automoveis
npm ci
```

Se o projeto já estiver baixado, abra o terminal na pasta que contém `package.json` e execute apenas `npm ci`.

### 🔑 Variáveis de ambiente

Crie `.env` na raiz a partir de `.env.example`. No PowerShell, para uma instalação nova:

```powershell
Copy-Item .env.example .env
```

Se `.env` já existir, mantenha as configurações existentes e confira os campos, sem sobrescrever o arquivo.

| Variável | Configuração |
| --- | --- |
| `PORT` | Porta HTTP. Use `3000`; o servidor aceita inteiros de 1024 a 65535. |
| `MONGODB_URI` | URI do MongoDB com usuário, senha e nome do banco. |
| `SESSION_SECRET` | Valor aleatório com pelo menos 32 caracteres para assinar a sessão. |

Exemplo de formato da URI, com valores ilustrativos que devem ser substituídos:

```text
mongodb+srv://USUARIO:SENHA@HOST/sistema_aluguel_automoveis?retryWrites=true&w=majority
```

No Atlas, configure um usuário de banco com acesso ao banco escolhido e libere o IP da máquina na lista de acesso de rede. Caracteres especiais na senha precisam estar codificados para uso na URI.

Para gerar o valor de `SESSION_SECRET`:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copie o resultado para `SESSION_SECRET` no `.env`. O arquivo `.env` e a pasta `node_modules` são ignorados pelo Git; somente `.env.example`, sem credenciais, é versionado.

### 💾 Inicialização do banco

Não há migrações SQL nem importação obrigatória. O MongoDB cria as coleções conforme os dados são gravados. Depois de conectar o servidor, use o roteiro de [dados de exemplo](#demonstracao) para preencher o banco pelas telas.

### ⚡ Executar a aplicação

Durante o desenvolvimento, com reinício automático:

```bash
npm run dev
```

Para iniciar sem observar alterações nos arquivos:

```bash
npm start
```

Execute um dos comandos por vez. Acesse <http://localhost:3000> e mantenha o terminal aberto. Use `Ctrl+C` para encerrar. Se alterar `PORT`, ajuste também a porta no navegador.

O servidor conecta ao MongoDB antes de receber requisições. Em caso de falha, confira a URI, o usuário e a lista de acesso de rede no Atlas. Se a porta estiver ocupada, encerre a outra instância ou escolha outra porta no `.env`.

<a id="deploy"></a>
## 🚀 Deploy

O projeto está preparado para execução local, com o servidor vinculado a `127.0.0.1`. Não há endereço público de hospedagem configurado. Uma publicação em nuvem exige adequar o endereço de escuta, as variáveis de ambiente e o uso de HTTPS para os cookies de produção.

<a id="estrutura"></a>
## 📂 Estrutura de Pastas

```text
sistema-aluguel-automoveis/
|-- docs/
|   |-- historias-usuario.md
|   +-- uml/
|       |-- sprint-1/
|       |-- sprint-2/
|       +-- sprint-3/
|-- public/
|   |-- css/style.css
|   +-- js/
|-- src/
|   |-- config/
|   |-- controllers/
|   |-- middlewares/
|   |-- models/
|   |-- routes/
|   |-- views/
|   |-- app.js
|   +-- server.js
|-- .env.example
|-- .gitignore
|-- package-lock.json
|-- package.json
+-- README.md
```

<a id="demonstracao"></a>
## 🎥 Demonstração

### 🌐 Aplicação web

Depois de configurar o `.env` e iniciar o servidor, acesse <http://localhost:3000>. O roteiro abaixo percorre os principais fluxos da aplicação com dados fictícios.

### Dados de exemplo

Os dados abaixo são fictícios e devem ser cadastrados pelas telas. Não existem contas de demonstração criadas automaticamente. Utilize um banco separado se quiser manter os exemplos isolados de outros cadastros.

Em `/cadastro`, crie as três contas. Para demonstração local, pode usar a senha `Aluguel123!` nas três; não reutilize uma senha pessoal.

| Nome da conta | E-mail | Perfil |
| --- | --- | --- |
| Cliente Exemplo | cliente@exemplo.com | Cliente |
| Agente Empresa | empresa@exemplo.com | Agente |
| Agente Banco | banco@exemplo.com | Agente |

Entre em `/entrar`. Para trocar de conta, volte à página inicial, clique em **Sair** e entre com a outra conta.

1. **Dados do cliente:** entre com `cliente@exemplo.com`, abra **Cadastrar cliente** e preencha nome Cliente Exemplo, CPF `00000000000`, RG `RG-TESTE`, endereço Rua Exemplo, 10 e profissão Analista. Adicione o empregador Empresa Exemplo com rendimento `2500`. O cadastro pessoal deve ser feito com a conta do cliente para ficar associado a ela.
2. **Empresa:** entre com `empresa@exemplo.com`, abra **Dados do agente** e cadastre Empresa Exemplo, CNPJ `00.000.000/0001-00`, endereço Rua Exemplo, 20 e tipo **empresa**.
3. **Automóvel:** ainda como empresa, abra **Consultar automóveis**, cadastre um Fiat Argo, ano `2024`, placa `ABC1D23`, matrícula `CAR-001` e selecione Empresa Exemplo como proprietário.
4. **Banco:** entre com `banco@exemplo.com`, abra **Dados do agente** e cadastre Banco Exemplo, CNPJ `00.000.000/0002-00`, endereço Rua Exemplo, 30 e tipo **banco**.
5. **Pedido:** entre como cliente, abra **Consultar meus pedidos** e crie um pedido para o automóvel cadastrado, de `10/12/2026` a `12/12/2026`. Abra os detalhes para consultar o status **Pendente**.
6. **Avaliação:** entre como empresa, abra **Avaliar pedidos**, escolha o pedido, selecione **Aprovado** e informe a justificativa “Dados de renda e período conferidos.” O servidor registra a data e a instituição responsável.
7. **Crédito opcional:** entre como banco, abra **Contratos de crédito** e cadastre um contrato para esse pedido, com valor `1250.50`, prazo `12` meses e situação **Ativo**.
8. **Execução:** entre como empresa, abra **Avaliar pedidos**, selecione **Minhas avaliações**, abra o pedido aprovado e clique em **Confirmar execução do contrato**.
9. **Acompanhamento:** entre como cliente e consulte o pedido. Confira o status **Contrato em execução**, o parecer, a justificativa e os dados do financiamento.

Os documentos fictícios acima servem apenas para demonstração: a aplicação não valida os dígitos verificadores do CPF e do CNPJ. Caso placa ou matrícula já existam, use outro identificador para o automóvel de exemplo.

### Outros fluxos para demonstrar

- Crie outro pedido e altere seu período enquanto ele estiver pendente.
- Cancele esse pedido e confira que ele não aparece entre os pedidos pendentes de avaliação.
- Crie um terceiro pedido e registre uma reprovação com justificativa, consultando o resultado como cliente.
- Cadastre uma segunda conta de cliente e confira que seus pedidos não incluem os da primeira conta.
- Edite dados de um cadastro e consulte novamente para conferir a persistência.
- Para demonstrar exclusão, use cadastros sem relacionamentos: um automóvel sem pedidos, por exemplo. A exclusão de um registro vinculado é bloqueada para preservar as referências.

<a id="testes"></a>
## 🧪 Testes

### Verificações realizadas

Durante o desenvolvimento foram executadas verificações HTTP e de persistência em banco isolado para os cadastros, permissões, pedidos, avaliação, execução e crédito. Os scripts de interface também foram verificados com simulação do DOM. Esses scripts de verificação não fazem parte do repositório; não há comando `npm test` configurado nem relatório de cobertura.

O roteiro da seção Demonstração permite repetir os fluxos manualmente. As telas de execução e de crédito foram conferidas no Chrome em emulação móvel de 412 × 922, incluindo o cadastro de um financiamento fictício. A tela e o botão de cancelamento foram conferidos visualmente; a confirmação final desse cancelamento ainda precisa ser repetida manualmente. Esses testes de emulação não substituem uma verificação em aparelho físico.

Limitações conhecidas:

- O perfil é escolhido pelo usuário no cadastro, sem aprovação administrativa, por se tratar de um protótipo acadêmico.
- Não há validação de dígitos verificadores do CPF e CNPJ nem consulta externa desses documentos.
- Não há bloqueio de períodos de aluguel sobrepostos para o mesmo automóvel.
- A avaliação financeira é manual, sem cálculo automático de limite por renda.
- O crédito registra valor, prazo e situação; não processa pagamentos nem calcula juros.
- Cadastros de clientes sem conta associada, feitos por agentes ou anteriores à autenticação, permanecem acessíveis aos agentes. Criar uma conta não associa esses registros automaticamente.

<a id="documentacoes"></a>
## 🔗 Documentações utilizadas

- [Node.js](https://nodejs.org/docs/latest-v24.x/api/)
- [Express](https://expressjs.com/)
- [MongoDB Atlas](https://www.mongodb.com/docs/atlas/)
- [Mongoose](https://mongoosejs.com/docs/guide.html)
- [express-session](https://github.com/expressjs/session)
- [connect-mongo](https://github.com/jdesboeufs/connect-mongo)
- [Fetch API — MDN](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API)

<a id="autores"></a>
## 👥 Autores

[Lucas Asth](https://github.com/Lucasasth3) — desenvolvimento e documentação do projeto.

<a id="contribuicao"></a>
## 🤝 Contribuição

Projeto acadêmico individual. Sugestões e problemas podem ser registrados nas issues do repositório. As alterações de regras de negócio devem ser acompanhadas da atualização dos modelos UML e da documentação correspondente.

<a id="agradecimentos"></a>
## 🙏 Agradecimentos

Ao professor João Paulo Aramuni pelo enunciado e pelo [template de README](https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/blob/main/TEMPLATES/template_README.md), adaptado às tecnologias e funcionalidades desta aplicação.

<a id="licenca"></a>
## 📄 Licença

O repositório não possui um arquivo de licença definido.
