# CFO | Central de Correções

Página do fórum para receber e analisar sugestões de correção de scripts de aula, scripts de avaliação e documentos. O nick é identificado automaticamente pela sessão do fórum, enquanto os dados e acessos são mantidos em uma planilha Google por meio de um Web App do Google Apps Script.

## Estrutura

- `forum/index.html`: carregador mínimo para publicação como página personalizada no fórum.
- `public/assets/`: CSS e JavaScript publicados no Cloudflare.
- `google-apps-script/`: setup da planilha e endpoints GET/POST.

## Executar o frontend

```bash
npm install
npm run dev
```

Em ambiente local, a identificação automática depende de uma rota `/forum` que contenha `_userdata["username"]`, assim como no `cfo-link-tree`.

Para visualizar a página com uma sessão do fórum simulada:

```bash
npm run preview:forum
```

Por padrão, a prévia usa o nick `Goufix` em `http://127.0.0.1:4173`. Para testar outro usuário, execute `MOCK_FORUM_USER=OutroNick npm run preview:forum`.

## Publicar os assets

```bash
npm run deploy
```

O domínio configurado é `cfo-script-and-docs-fixes.goufix.dev`. Depois do deploy, copie o conteúdo de `forum/index.html` para a página personalizada do fórum. A página do fórum carrega o JavaScript externo, que monta toda a interface e consulta `/forum` para identificar o usuário conectado.

## Configurar a planilha

1. Crie uma planilha Google vazia e abra `Extensões > Apps Script`.
2. Crie três arquivos no projeto Apps Script: `setup.gs`, `get.gs` e `post.gs`.
3. Cole em cada arquivo o conteúdo correspondente de `google-apps-script/`.
4. Execute `setupCorrectionsSpreadsheet` uma vez e autorize o script.
5. Ajuste o nick e o cargo do usuário inicial na aba `Acessos`. O token gerado aparece no alerta e na primeira linha da aba.
6. Para adicionar outro analista, execute `generateAccessToken`, informe o nick e ajuste o cargo na nova linha. O token seguirá o formato `Nick-XXXXXXXX`.

Ao abrir ou recarregar a planilha, o script adiciona o menu `CFO` com as ações `Gerar token de acesso` e `Configurar planilha`. Na primeira execução do setup após esta atualização, acessos antigos que estiverem sem nick também solicitarão o preenchimento.

O setup também compacta automaticamente os registros da aba `Acessos`. Isso evita que validações aplicadas às linhas vazias façam novos tokens serem gravados depois da linha 1000.

A coluna `Cargo` é preenchida por fórmula a partir da planilha de membros. O nick é procurado na coluna F da aba `Listagem de Membros`, e o cargo correspondente é retornado da coluna E. Na primeira execução, clique na célula `C2` da aba `Acessos` e autorize o `IMPORTRANGE` em `Permitir acesso`.

Para adicionar um botão visual dentro da aba `Acessos`:

1. Use `Inserir > Desenho` e crie um botão com o texto `Gerar token`.
2. Salve o desenho e abra o menu de três pontos dele.
3. Selecione `Atribuir script`.
4. Informe `generateAccessToken`, sem parênteses.

## Publicar a API

1. No Apps Script, selecione `Implantar > Nova implantação`.
2. Escolha `App da Web`.
3. Em `Executar como`, selecione sua conta.
4. Em `Quem pode acessar`, selecione `Qualquer pessoa`.
5. Implante e copie a URL terminada em `/exec`.
6. Atualize a constante `API_URL` em `public/assets/app.js` caso a implantação seja recriada com outra URL.

Ao alterar qualquer arquivo `.gs`, crie uma nova versão da implantação para publicar a mudança.

## Fluxos

- O envio exige uma sessão válida no fórum e usa automaticamente o nick identificado.
- Toda correção cria uma linha com status `Pendente`.
- O número de ordem é gerado automaticamente pelo POST em sequência (`001`, `002`, `003`...).
- O avatar no topo abre o login por token.
- O token é validado na aba `Acessos` e armazenado no `localStorage` do navegador.
- Usuários autenticados podem filtrar a fila e aprovar ou reprovar sugestões.
- Reprovações exigem uma justificativa.
