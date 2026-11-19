# Strike Thai Itaí: pendências (versão 2, com material do cliente)

## Já no site
- Logo Strike Thai Itaí, selo Rodrigo Biazon (RB 1998) e cores amarelo/preto da marca
- Modalidades: jiu-jitsu, muay thai, boxe e MMA, com turmas e idades do cartaz da grade
- Grade de aulas completa (seg/qua/sex, ter/qui, sábado), com filtro e destaque da aula acontecendo agora
- Aula experimental grátis (confirmada nos cartazes)
- Professor: faixa preta 3º grau de jiu-jitsu (CBJJP/IPJJF), grau preto de muay thai (CBMT/BT), CREF 213661-G/SP (bio do Instagram)
- Regras do tatame, parceiros (Auto Posto Imperial e iGO Mobilidade), contatos do Rodrigo e da Aline, e-mail, Instagram e YouTube
- Mini galeria 3D com 10 fotos (zip do cliente + Instagram)

## Confirmar com o cliente
- [ ] "Rodrigo Biazon no tatame desde 1998": o 1998 do selo RB é o ano em que ele começou? (aparece nos números da página)
- [ ] Pode mostrar o telefone e o nome da Aline Ribeiro e o e-mail digo.jj@hotmail.com no rodapé?
- [ ] MMA: tem turma própria ou é o "Combate"/"Sparring" das 21h? (hoje o card do MMA mostra esses dois treinos)
- [ ] Fotos com crianças e adolescentes (graduação e boxe): os responsáveis autorizam aparecer no site?
- [ ] Fotos em maior resolução da estrutura e dos treinos (as do Instagram vieram em 640 px)
- [ ] Domínio próprio (opcional), ex.: strikethaiitai.com.br

## Onde trocar
| Item | Arquivo |
|---|---|
| Fotos da galeria | `assets/img/g-*.webp` e a lista `.ring` no `index.html` |
| Grade de aulas | seção `#grade` do `index.html` (cada aula tem `data-start`/`data-end` em minutos) |
| Mensagens do WhatsApp | `SITE_CONFIG.MESSAGES` no `main.js` |
| Horário de funcionamento | `OPENING_HOURS` no `main.js` e seção `#como-chegar` |
