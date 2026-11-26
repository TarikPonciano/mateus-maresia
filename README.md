# Mateus Maresia — site

Portfólio de **Mateus Maresia** (produção audiovisual, fotografia e color grading).
Site estático (HTML + CSS + JS puro), publicado no GitHub Pages.

## Como editar

| O quê | Onde |
|---|---|
| Fotos do topo e vídeos do portfólio 3D | `js/data.js` |
| Destaques, fotografia, sobre, serviços e contato | `index.html` |
| Cores (o ciano é `--accent`) e fontes | `css/style.css`, bloco `:root` |
| Imagens | `assets/img/` |

Os vídeos abrem no player do próprio Instagram: basta informar o caminho do post
(`reel/CODIGO` ou `p/CODIGO`) em `data-ig` (destaques) ou em `ig` (portfólio).

Para adicionar e-mail ou WhatsApp, descomente o bloco indicado na seção de contato do `index.html`.

## Rodar localmente

```
python -m http.server 8765
```

e abra http://localhost:8765.
