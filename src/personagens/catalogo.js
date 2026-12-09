/* ---------- personagens ---------- */
const DASH = { n: 'Esquiva', icon: 'dash', cd: 1.4 };
const SHIELD = { n: 'Escudo', icon: 'shield', cd: 0 };
const CHARS = {
  kael: { name: 'Kael', title: 'o Elementalista', role: 'Ataca de longe com fogo, gelo e raio. Frágil, mas cria reações sozinho.', hp: 110, speed: 7.2, color: 0x5aa0ff, build: buildKael,
    lines: ['Kael: Essa cripta cheira a magia antiga... e a encrenca.', 'Kael: Calor demais até para quem solta bola de fogo.', 'Kael: Sinto um vento frio vindo de cima. Uma saída!', 'Kael: Luz do sol de verdade! Eu já nem lembrava como era.'],
    abil: { basic: { n: 'Bola de Fogo', icon: 'fire', cd: 0.3, d: 'deixa o alvo queimando.' },
      q: { n: 'Leque de Gelo', icon: 'ice', cd: 4, d: 'cinco estilhaços que congelam e deixam lentos.' },
      e: { n: 'Corrente de Raio', icon: 'bolt', cd: 6, d: 'salta entre até cinco inimigos e eletrifica.' },
      r: { n: 'Meteoro', icon: 'meteor', cd: 12, d: 'cai onde você mira: dano em área e queimadura.' } } },
  nyra: { name: 'Nyra', title: 'a Monja Tecnoarcana', role: 'Espadachim tecnoarcana: corta de perto com a Espada de Luz, raios e magia.', hp: 145, speed: 7.6, color: 0x5ff2e0, build: buildNyra,
    lines: ['Nyra: Lâmina carregada, circuitos prontos. Vamos nessa.', 'Nyra: Temperatura crítica. Ainda bem que meu traje aguenta.', 'Nyra: Sensores captando luz natural adiante. Continuem!', 'Nyra: Sensores captando movimento entre as árvores. Muito movimento.'],
    abil: { basic: { n: 'Espada de Luz', icon: 'sword', cd: 0.26, d: 'combo de três cortes rápidos; o terceiro atordoa e solta uma lâmina de luz.' },
      q: { n: 'Torreta Tesla', icon: 'turret', cd: 9, d: 'torreta que dispara raios elétricos por 10 s.' },
      e: { n: 'Salto Sísmico', icon: 'leap', cd: 7, d: 'salta até a mira, fica intocável no ar e atordoa ao cair.' },
      r: { n: 'Vórtice Arcano', icon: 'vortex', cd: 14, d: 'puxa os inimigos, marca com magia arcana e explode.' } } },
  lira: { name: 'Lira', title: 'a Arqueira Lunar', role: 'A mais rápida. Flechas arcanas, fogo do céu e armadilhas de gelo.', hp: 100, speed: 7.9, color: 0xd8b0ff, build: buildLira,
    lines: ['Lira: Pedra fria e mortos-vivos. Não é o meu terreno, mas serve.', 'Lira: Cuidado onde pisa. Aqui o chão também ataca.', 'Lira: Estou ouvindo pássaros. Estamos perto da superfície.', 'Lira: Esta floresta já foi minha casa. Vou libertá-la.'],
    abil: { basic: { n: 'Flecha de Luz', icon: 'arrow', cd: 0.4, d: 'flecha fina e luminosa em linha reta, com rastro; atravessa um inimigo e dói mais que a bola do Kael.' },
      q: { n: 'Chuva Incendiária', icon: 'rain', cd: 7, d: 'flechas em chamas caem na área mirada.' },
      e: { n: 'Armadilha de Gelo', icon: 'trap', cd: 6, d: 'explode quando pisam: congela e prende no lugar.' },
      r: { n: 'Flecha da Lua', icon: 'moon', cd: 13, d: 'um raio de luz atravessa a sala inteira.' } } },
  toran: { name: 'Toran', title: 'o Guardião Rúnico', role: 'Tanque de martelo e escudo. Gelo, trovão e muita vida.', hp: 185, speed: 6.6, color: 0x8fd0ff, build: buildToran,
    lines: ['Toran: Que venham. Meu martelo está com saudade de trabalhar.', 'Toran: Uma forja! Quando acabar, vou consertar meu escudo aqui.', 'Toran: Cristais e aranhas. Prefiro os esqueletos.', 'Toran: Árvores que andam? Martelo também derruba madeira.'],
    abil: { basic: { n: 'Martelada', icon: 'hammer', cd: 0.55, d: 'golpe largo; o terceiro congela em volta.' },
      q: { n: 'Martelo Trovejante', icon: 'throw', cd: 6, d: 'arremessa o martelo, que eletrifica na ida e na volta.' },
      e: { n: 'Investida de Escudo', icon: 'charge', cd: 7, d: 'avança atropelando e atordoando quem estiver no caminho.' },
      r: { n: 'Tempestade Rúnica', icon: 'storm', cd: 16, d: 'raios caem nos inimigos por 5 s e você leva metade do dano.' } } }
};
/* armas: uma categoria por herói, 3 níveis cada */
