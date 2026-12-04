# Como validar o cadastro de clientes

## 1. Iniciar

Na pasta do projeto, execute `npm run dev` e abra http://localhost:3000.
O `.env` deve conter a URI do banco configurado. O servidor só abre a porta após conectar ao MongoDB.

## 2. Abrir o formulário

Clique em **Cadastrar cliente** na página inicial, ou abra http://localhost:3000/clientes/novo.
Confira nome, CPF, RG, endereço, profissão e os três espaços para vínculos.

## 3. Cadastrar sem vínculos

Use dados fictícios: nome **Cliente de teste**, CPF **00000000000**, RG **RG-TESTE**, endereço **Rua de teste, 10** e profissão **Estudante**.
Deixe os vínculos vazios e envie. Deve aparecer **Cliente cadastrado com sucesso** e um formulário limpo.
O CPF é tratado como texto obrigatório; a verificação de seus dígitos não faz parte desta etapa.

## 4. Conferir no Atlas

Abra o cluster do projeto e **Browse collections**. Selecione o banco **sistema_aluguel_automoveis** e a coleção **clientes**.
Localize o registro pelo nome fictício. Os dados devem estar salvos e `vinculosEmpregaticios` deve ser uma lista vazia.
Reinicie o servidor e atualize a consulta no Atlas: o registro deve continuar existindo.

## 5. Cadastrar com três vínculos

Preencha outro cliente fictício. Informe três empregadores e rendimentos como **1000**, **1500.50** e **0**.
Depois de enviar, confira no Atlas os três objetos com `empregador` e `rendimento`. Zero deve ser aceito.

## 6. Conferir o envio pelo JavaScript

Abra as ferramentas do navegador com F12 e a aba **Network/Rede**. Ao cadastrar, deve aparecer um `POST /clientes` com corpo JSON e status **201**. A tela mostra a confirmação sem recarregar a página. Respostas **400** trazem a lista de erros; o JavaScript mantém o formulário preenchido para correção.

## 7. Testar erros

- Deixe um dado pessoal obrigatório vazio: o navegador deve impedir o envio.
- Preencha somente o empregador de um vínculo: o servidor deve pedir o rendimento e manter os dados para correção.
- Preencha somente o rendimento de um vínculo: o servidor deve pedir o empregador.
- Tente um rendimento negativo: o navegador deve bloquear; o modelo também o rejeita caso o HTML seja contornado.
- A tela oferece somente três vínculos. Um envio manual com quatro vínculos preenchidos deve ser rejeitado pelo servidor, sem criar o cliente.

## 8. Conferir antes do commit

Execute `git status`. O `.env` não deve aparecer e `.env.example` deve continuar sem credenciais.
Esta etapa cadastra clientes. Listagem, edição, exclusão e autenticação serão implementadas depois.

## Consulta

1. Abra `/clientes` e confira os registros em ordem alfabética.
2. Clique em **Ver dados** e confira nome, CPF, RG, endereço, profissão e vínculos com os dados cadastrados.
3. Consulte um cliente sem vínculos e confira a mensagem correspondente.
4. Abra `/clientes/000000000000000000000000` e confira a mensagem de cliente não encontrado.
5. Pela aba Network, confira que as consultas usam GET e que um identificador inválido em `/api/clientes/abc` recebe HTTP 400.
6. Confira a lista em uma janela estreita: a tabela deve permitir rolagem horizontal sem cortar as ações.
