# Strike Thai Itaí: o que pedir ao cliente antes de publicar

Tudo marcado no site com etiqueta amarela "A CONFIRMAR / TROCAR" depende destes itens.

- [ ] 5 a 10 fotos reais (treino, fachada, professor). Ideal: horizontais para o topo, verticais para as seções.
- [x] Instagram: https://www.instagram.com/rodrigobiazonbjj/ (já no site). Falta: logo, se houver.
- [ ] O @ do Instagram tem "bjj": a academia também dá jiu-jitsu? Só incluir no site se confirmar.
- [ ] Modalidades oferecidas além do muay thai (se houver) e grade de aulas (dias, horários, turmas).
- [ ] Existe aula experimental? É grátis? Como funciona?
- [ ] Podemos citar preços/planos no site?
- [ ] Nome e apresentação curta do professor (Rodrigo Biazon?), com foto.
- [ ] Domínio próprio (opcional), ex.: strikethaiitai.com.br

## Onde trocar cada coisa

| Item | Arquivo | Como |
|---|---|---|
| Fotos | `index.html` | Trocar cada `<div class="ph">` pelo `<picture>` do comentário `TROCAR` logo acima. Salvar em `assets/fotos/` em WebP (máx. ~1600px de largura). |
| Foto de fundo do topo | `index.html` (seção `hero`) | Mesma ideia, e remover o `<span class="todo-tag hero__todo">`. |
| Instagram | `main.js` | Preencher `INSTAGRAM_URL` em `SITE_CONFIG`. Vazio = link escondido. |
| Mensagem do WhatsApp | `main.js` | `WHATSAPP_MESSAGE`. |
| Professor | `index.html` (seção `professor`) | Trocar a etiqueta e o texto em itálico. |
| Modalidades / grade | `index.html` | Trocar as etiquetas amarelas e o bloco "Grade de aulas". |
| Aula experimental | `index.html` | Só escrever "aula experimental grátis" se o cliente confirmar. |

Antes de publicar a versão final, buscar por `todo-tag`, `ph` e `TROCAR` no `index.html`: não pode sobrar nenhum.
