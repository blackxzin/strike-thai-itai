# Strike Thai Itaí: site

Site de uma página da Strike Thai Itaí (jiu-jitsu, muay thai, boxe e MMA em Itaí, SP). HTML, CSS e JavaScript puros, sem build e sem bibliotecas.

- `index.html`: conteúdo, SEO local, Open Graph e dados estruturados (`ExerciseGym`)
- `styles.css`: estilos mobile-first em amarelo e preto da marca; efeitos 3D em CSS; respeita `prefers-reduced-motion`
- `main.js`: abertura com contador, moeda 3D do selo, cards que viram, grade com filtro e "aula agora", galeria 3D que gira com a rolagem (com lightbox), contadores e links do WhatsApp
- `assets/img/`: logo, selo, parceiros e fotos em WebP
- `PENDENCIAS.md`: o que ainda confirmar com o cliente

## Rodar local

```bash
python3 -m http.server 8080
```

## Deploy

Projeto estático na Vercel, conectado ao GitHub: cada push na `main` publica.
