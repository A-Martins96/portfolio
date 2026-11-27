# Portfólio · André Martins

Site estático (HTML, CSS e JavaScript, sem build) com os projetos em destaque, trajetória e contato.

## Ver localmente
```bash
python -m http.server 5180 --directory portfolio
```
Abra http://localhost:5180.

## Estrutura
| Arquivo | Conteúdo |
|---|---|
| `index.html` | Todo o conteúdo do site |
| `style.css` | Visual, tema claro e escuro, versão para celular |
| `script.js` | Desenha o gráfico ilustrativo do caso Cortes Live |
| `assets/fase-zero.jpg` | Print da tela inicial do Fase Zero |

## Antes de publicar
- [ ] Tornar públicos `saas-petshop` e `cortes-live` (os links do site apontam para eles). Ver `../readmes/00-LEIA-PRIMEIRO.md`.
- [ ] Rodar `mvn test` e fazer merge do PR #1 do ProjetoFinalDIO (o caso 04 descreve a versão corrigida).
- [ ] Confirmar os sites da seção "Sites que criei" e, se quiser, adicionar o link de cada um.
- [ ] Opcional: adicionar um e-mail profissional na seção de contato (comentário no `index.html`).

## Publicar na Vercel
1. Crie um repositório público `portfolio` no GitHub com o conteúdo desta pasta.
2. Na Vercel: Add New → Project → importe o repositório → Framework "Other" → Deploy.
3. O endereço fica como `portfolio-xxx.vercel.app`; em Settings → Domains dá para trocar por um nome melhor.
4. Coloque o link no LinkedIn (Dados de contato → Site → Portfólio) e no README do perfil do GitHub.
