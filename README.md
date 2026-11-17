# Strike Thai Itaí: site

Site de uma página da Strike Thai Itaí (muay thai em Itaí, SP). HTML, CSS e JavaScript puros, sem build.

- `index.html`: conteúdo, SEO local, Open Graph e dados estruturados (`ExerciseGym`)
- `styles.css`: estilos mobile-first (360 px a 1440 px), respeita `prefers-reduced-motion`
- `main.js`: link do WhatsApp com mensagem pronta, Instagram opcional, status "aberto agora", animações leves
- `assets/`: favicon e imagem de compartilhamento (`og-image.png`)
- `PENDENCIAS.md`: o que pedir ao cliente e onde trocar

## Rodar local

```bash
python3 -m http.server 8080
```

## Deploy

Projeto estático. Na Vercel: importar o repositório, framework "Other", sem build command. Se trocar de domínio, atualizar as URLs absolutas (`canonical`, `og:url`, `og:image` e JSON-LD) no `index.html`.
