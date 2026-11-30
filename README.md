# Formulário de Contato (Node.js + Express)

Aplicação web de formulário de contato desenvolvida em Node.js com Express, com validação de campos obrigatórios, proteção anti-bot com Google reCAPTCHA v2, validação de e-mail e envio de mensagens via SMTP com Nodemailer (configurado para testes na Sandbox do Mailtrap).

## Funcionalidades

- Interface de formulário de contato servida em `public/contactform.html`, com estilização em `public/style.css` e controle de envio/feedback no frontend em `public/app.js`.
- Validação de campos obrigatórios no backend na rota `POST /send-email`.
- Verificação do token do Google reCAPTCHA v2 no servidor através da API `siteverify`.
- Validação de endereço de e-mail com `deep-email-validator`.
- Envio de e-mails via protocolo SMTP usando `nodemailer` e variáveis de ambiente carregadas via `dotenv`.
- Prevenção de envios duplicados no frontend desabilitando o botão durante o processamento da requisição.

## Estrutura do Projeto

- `server.js`: servidor Express, rota `/send-email`, validação do reCAPTCHA, validação de e-mail e envio SMTP via Nodemailer.
- `package.json`: dependências e scripts do projeto (incluindo `npm run dev`).
- `.env.example`: modelo das variáveis de ambiente necessárias (sem credenciais reais).
- `.gitignore`: ignora pastas e arquivos sensíveis/gerados localmente (`node_modules/` e `.env`).
- `public/contactform.html`: estrutura HTML do formulário e widget do reCAPTCHA v2.
- `public/style.css`: estilos visuais da página.
- `public/app.js`: captura dos dados do formulário, requisição `fetch` para `/send-email`, bloqueio temporário do botão e exibição de feedback.

## Como Rodar o Projeto Localmente

### 1. Clonar o repositório e instalar as dependências
No terminal, dentro da pasta do projeto, execute:

npm install

### 2. Configurar as variáveis de ambiente
Copie o arquivo `.env.example` para um arquivo chamado `.env`:

cp .env.example .env

*(No Windows PowerShell, se preferir, você também pode usar `copy .env.example .env` ou criar o arquivo `.env` manualmente na raiz do projeto.)*

Abra o arquivo `.env` e preencha com os seus dados reais (credenciais SMTP da Sandbox do Mailtrap, e-mails de origem/destino e chave secreta do reCAPTCHA):

PORT=3000
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=seu_usuario_mailtrap
SMTP_PASS=sua_senha_mailtrap
EMAIL_FROM=teste@seudominio.com
EMAIL_TO=destinatario@email.com
RECAPTCHA_SECRET_KEY=sua_chave_secreta_recaptcha

### 3. Iniciar o servidor
Execute o projeto em modo de desenvolvimento:

npm run dev

*(Caso não utilize `nodemon`, o servidor também pode ser iniciado com `node server.js`.)*

Aguarde no terminal a confirmação de que o servidor está rodando na porta `3000`.

### 4. Testar o envio e verificar no Mailtrap Sandbox
1. Abra `http://localhost:3000/` no navegador (use `Ctrl + F5` se precisar recarregar ignorando o cache).
2. Preencha os campos **Nome**, **E-mail**, **Assunto** e **Mensagem**, marque a caixa do **reCAPTCHA** e clique em **Enviar mensagem**.
3. Aguarde a confirmação na tela e verifique no terminal o log de envio do servidor.
4. Acesse a sua caixa de testes (**My Sandbox**) no painel do **Mailtrap** para conferir se a mensagem chegou, visualizar o conteúdo e inspecionar os detalhes do e-mail enviado.

## Observações de Segurança e Entrega

- O arquivo `.env` com credenciais reais de SMTP e chave secreta do reCAPTCHA não é versionado no Git (está listado no `.gitignore`), mantendo apenas o `.env.example` no repositório.
- O envio de testes utiliza a Sandbox do Mailtrap para simulação e inspeção de e-mails sem necessidade de domínio próprio verificado.