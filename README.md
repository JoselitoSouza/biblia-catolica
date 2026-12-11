# Bíblia Sagrada — app católico

Leitor da Bíblia com os 73 livros do cânon católico. Sem dependências e sem etapa de build:
basta abrir `index.html` no navegador.

## Estrutura

- `index.html`, `css/estilo.css`, `js/app.js` — o aplicativo.
- `dados/indice.js` — lista dos livros (testamento, grupo, nome, abreviatura, nº de capítulos).
- `dados/livros/*.js` — um arquivo por livro, carregado sob demanda.
- `fontes/usfm/` — texto-fonte em USFM.
- `ferramentas/gerar-dados.mjs` — converte `fontes/usfm` em `dados/` (`node ferramentas/gerar-dados.mjs`).

## Texto bíblico

Bíblia Portuguesa Mundial (eBible.org, `porbrbsl`), em domínio público. É uma tradução ainda em
revisão e **sem aprovação eclesiástica**; foi escolhida por ser a única em português de uso livre
com todos os livros católicos. Ester e Daniel usam o texto grego, que inclui os trechos
deuterocanônicos (Dn 3,24-90; 13; 14). Baruc 6 é a Carta de Jeremias.

Para trocar de tradução, substitua os arquivos em `fontes/usfm` (ou adapte o script) e gere os dados de novo.

## Login (Supabase)

A leitura é aberta a todos; o login é opcional. Os **favoritos só funcionam para quem está autenticado**
e pertencem à conta. Destaques e posição de leitura funcionam sem login (ficam no navegador) e, com login,
são sincronizados com a conta.

Para ativar:

1. Crie um projeto em https://supabase.com.
2. No SQL Editor do projeto, rode `supabase/esquema.sql` (cria a tabela `dados_usuario` com acesso restrito ao dono).
3. Em Authentication → URL Configuration, coloque o endereço do app em "Site URL" e em "Redirect URLs"
   (para testar localmente: `http://127.0.0.1:8765`). É para onde vão os links de confirmação e de troca de senha.
4. Preencha `js/config.js` com a URL do projeto e a chave **pública** (publishable/anon). Nunca use a chave secreta.

Observações:

- O login precisa do app servido por http(s); abrindo `index.html` direto do disco os links de e-mail não voltam para o app.
- A biblioteca do Supabase é carregada da CDN jsDelivr; sem internet o app abre normalmente, só sem login.
- Ao sair da conta, favoritos e destaques são apagados do aparelho (continuam na conta).
