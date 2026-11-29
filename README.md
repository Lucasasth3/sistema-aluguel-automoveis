# Sistema Web de Aluguel de Automóveis

Projeto acadêmico de gestão de pedidos de aluguel de automóveis.

## Estado atual

Servidor Express com HTML, CSS e JavaScript, conexão com MongoDB e cadastro de clientes com até três vínculos empregatícios. Listagem, edição, exclusão e autenticação ainda não foram implementadas.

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

- [Requisitos](docs/requisitos.md)
- [Histórias de usuário](docs/historias-usuario.md)

## Diagramas — Sprint 1

- [Casos de uso](docs/uml/sprint-1/casos-de-uso.png)
- [Classes](docs/uml/sprint-1/classes.png)
- [Pacotes](docs/uml/sprint-1/pacotes.png)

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

Acesse http://localhost:3000/clientes/novo. O [roteiro de validação](docs/validacao-clientes.md) descreve como conferir o cadastro, a persistência e os erros de preenchimento.
