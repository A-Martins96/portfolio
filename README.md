# Portfólio · André Martins

Site estático (HTML, CSS e JavaScript, sem build) com cinco estudos de caso, a forma como uso IA, trajetória e contato.

## Ver localmente
```bash
python -m http.server 5180
```
Abra http://localhost:5180.

## Estrutura
| Arquivo | Conteúdo |
|---|---|
| `index.html` | Todo o conteúdo do site (o gráfico do caso Cortes Live é SVG estático) |
| `style.css` | Visual escuro (azul-marinho + azul), Inter e JetBrains Mono, versão para celular |
| `script.js` | Melhorias opcionais: destaca no menu a seção visível e revela os blocos ao rolar. Sem JavaScript, o site aparece inteiro |
| `assets/fase-zero.jpg`, `assets/ae-site.jpg` | Prints dos produtos no ar |
| `assets/og.jpg` | Imagem de compartilhamento (LinkedIn, WhatsApp), gerada a partir de `../linkedin/arte.html?formato=og` |
| `assets/favicon.svg` | Ícone da aba |

## Paleta
| Token | Cor | Uso |
|---|---|---|
| `--bg` | `#0a0f1c` | Fundo |
| `--surface` | `#111a2e` | Cartões |
| `--heading` / `--text` / `--muted` | `#f1f5f9` / `#cbd5e1` / `#94a3b8` | Títulos, texto, texto secundário |
| `--accent` | `#60a5fa` | Destaques, links |
| `--accent-strong` | `#2563eb` | Botão principal |
| `--accent-2` | `#22d3ee` | Apoio (gradiente do título, cortes do gráfico) |
| `--ok` | `#4ade80` | Status "Disponível" |

Todo texto passa de 4.5:1 de contraste. `--faint` (`#64748b`) é só para setas e marcadores, nunca para texto.

## Imagem de compartilhamento
Renderizar (PowerShell, a partir da pasta LinkDin):
```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --hide-scrollbars --virtual-time-budget=6000 --window-size=1200,630 --screenshot="$PWD\og.png" "file:///$PWD/linkedin/arte.html?formato=og"
```
Depois converta `og.png` para `portfolio/assets/og.jpg` (1200x630).

## E-mail de contato
Para mostrar um e-mail, adicione na seção `#contato` do `index.html` um botão `<a class="btn" href="mailto:...">`.

## Projetos apresentados
| Caso | Projeto | Repositório | Link público |
|---|---|---|---|
| 01 | Cortes Live | privado | demonstração sob pedido |
| 02 | Football Intelligence System | privado | demonstração sob pedido |
| 03 | Fase Zero | privado | https://fasezero.vercel.app |
| 04 | AE · Design & Tecnologia | privado | https://aesites.com.br |
| 05 | Controle de Estoque em Java | [público](https://github.com/A-Martins96/controle-estoque-java) | — |

## Publicação
No ar em **https://andre-smartins.vercel.app**, pelo projeto `andre-smartins` na Vercel, ligado a este repositório: cada push na `main` publica de novo.

Se mudar o endereço, atualize também `og:url`, `og:image` e `canonical` no `index.html`.

## Autor

**André Martins** · [Portfólio](https://andre-smartins.vercel.app) · [LinkedIn](https://www.linkedin.com/in/andre-smartins/) · [GitHub](https://github.com/A-Martins96)

## Licença

Código sob [MIT](LICENSE). Textos e imagens dos projetos são de André Martins.
