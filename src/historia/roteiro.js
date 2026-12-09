/* =====================================================================
   CRIPTA ARCANA: O SELO DAS QUATRO CHAMAS
   Roteiro como dados. Não depende de nada do motor.
   Uso: cole no index.html (ou carregue antes do jogo). Expõe window.STORY.

   CONVENÇÕES
   - Uma fala: { q: 'idDoFalante', t: 'texto' }  (1 a 3 linhas, caixa de diálogo)
   - Falante 'heroi' = herói do Jogador 1. Use STORY.falaDoHeroi() para variantes.
   - Placeholders resolvidos por STORY.resolver(texto, ctx):
       {heroi} nome do herói do J1      {chama} chama do J1 (ex.: "Chama Arcana")
       {chamaG1} {chamaG2} {chamaG3}     chamas levadas por cada general
       {companheiro} nome de um companheiro presente
       {traidor} nome do traidor (só em falas depois de revelado)
       {tecla.mover} {tecla.atacar} {tecla.esquiva} {tecla.escudo}
       {tecla.q} {tecla.e} {tecla.r} {tecla.ficha}  -> o motor troca por teclado ou controle
   - "espera" num passo do tutorial = a caixa só avança quando o jogador fizer a ação.
   - Nomes de chefes dos mapas novos são sugestões: se o módulo do mapa já tiver
     outro nome, troque só STORY.mapas[x].chefe.nome e as falas que o citam.
   ===================================================================== */
(function () {

const FALANTES = {
  heroi:     { nome: '{heroi}',               cor: '#ffffff' },
  mestre:    { nome: 'Mestre Eldrin',         cor: '#ffd27a' },
  arauto:    { nome: 'Arauto Sem-Rosto',      cor: '#b070ff' },
  eco:       { nome: 'O Eco dos Quatro',      cor: '#9ae8ff' },
  morvath:   { nome: 'Uma voz no escuro',     cor: '#ff4a6a' },   // vira 'Morvath' no Cume
  narrador:  { nome: '',                      cor: '#c8c8d0' },
  sela:      { nome: 'Sela',                  cor: '#e8a060' },
  caius:     { nome: 'Irmão Caius',           cor: '#f0e0a0' },
  bram:      { nome: 'Bram',                  cor: '#c09070' },
  aelin:     { nome: 'Aelin',                 cor: '#8aff9a' },
  dorn:      { nome: 'Dorn',                  cor: '#d0d0d0' },
  yssa:      { nome: 'Yssa',                  cor: '#a0e0ff' },
  chefe:     { nome: '{chefe}',               cor: '#ff7a7a' }
};

/* As quatro chamas. Cada herói é herdeiro de uma. */
const CHAMAS = {
  arcana: { nome: 'Chama Arcana', heroi: 'kael',  cor: '#5aa0ff',
            bencao: { d: 'Dano de poderes +15%.', poderDano: 0.15 } },
  furia:  { nome: 'Chama da Fúria', heroi: 'nyra', cor: '#ff6a3a',
            bencao: { d: 'Ataque básico 15% mais rápido.', atkVel: 0.15 } },
  vento:  { nome: 'Chama do Vento', heroi: 'lira', cor: '#d8b0ff',
            bencao: { d: 'Movimento +12% e esquiva recarrega 25% mais rápido.', vel: 0.12, esquivaCd: -0.25 } },
  terra:  { nome: 'Chama da Terra', heroi: 'toran', cor: '#8fd0ff',
            bencao: { d: '+25 de vida máxima e escudo gasta 25% menos.', vidaMax: 25, escudoCusto: -0.25 } }
};
/* Recuperar uma chama: o herdeiro dela (se estiver jogando) ganha 1 especial R novo
   à escolha; o grupo todo ganha a bênção da chama até o fim da partida. */

/* ---------------------------------------------------------------------
   ORDEM DOS MAPAS (16 no total, contando o prólogo)
   --------------------------------------------------------------------- */
const ORDEM = {
  prologo: ['templo'],
  cap1: ['prisao', 'esgotos', 'cripta'],
  cap2: ['minas', 'lava', 'lago'],
  cap3: ['aurora', 'floresta', 'ruinas', 'pantano'],
  cap4: { escolha: 'encruzilhada',
          rotaA: ['vila', 'deserto'],
          rotaB: ['geleira', 'desfiladeiro'],
          final: ['cume'] }
};

const CAPITULOS = {
  prologo: { titulo: 'Prólogo', sub: 'A Vigília' },
  cap1:    { titulo: 'Capítulo 1', sub: 'A Fuga' },
  cap2:    { titulo: 'Capítulo 2', sub: 'As Profundezas' },
  cap3:    { titulo: 'Capítulo 3', sub: 'A Luz' },
  cap4:    { titulo: 'Capítulo 4', sub: 'A Montanha' }
};

/* ---------------------------------------------------------------------
   PRÓLOGO: O TEMPLO DO VÉU (tutorial + batalha perdida)
   --------------------------------------------------------------------- */
const PROLOGO = {
  mapa: 'templo',
  titulo: 'O Templo do Véu',
  sub: 'Esta noite, as quatro chamas se reúnem',
  regras: {
    // Durante o tutorial: Q e E liberados temporariamente. Depois do desmaio, somem
    // (o Eco explica na Cripta). Os Grimórios devolvem os poderes no ritmo normal.
    poderesTemporarios: ['q', 'e'],
    mestreAliado: { hp: 400, invulneravelAte: 'arauto', dano: 18, ataque: 'onda de luz em cone' },
    ondasInfinitas: { inicio: 4, porOnda: 3, intervalo: 8, max: 60,
                      tipos: ['cultista', 'esqueleto', 'fagulha', 'ogro'] },
    arautoNaOnda: 5,             // na 5ª onda entra o Arauto e mata o mestre (cena com falas)
    depoisDaMorteDoMestre: {     // impossível vencer; ninguém tem game over
      danoRecebido: 3, vidaMinima: 1, desmaioAoChegarEm: 1, ondasDobradas: true },
    corteFinal: 'tela preta 2 s, depois "Capítulo 1: A Fuga" e a Prisão'
  },
  tutorial: [
    { q: 'mestre', t: 'De novo, {heroi}. Um herdeiro que hesita é um herdeiro morto. Ande até o círculo de treino.', espera: 'mover', dica: '{tecla.mover} para andar' },
    { q: 'mestre', t: 'Os bonecos de palha não revidam. Os servos do escuro, sim. Ataque.', espera: 'atacar', dica: '{tecla.atacar} para atacar' },
    { q: 'mestre', t: 'Quem não sabe sair do caminho não chega ao fim do caminho. Esquive.', espera: 'esquiva', dica: '{tecla.esquiva} para esquivar' },
    { q: 'mestre', t: 'Agora levante a guarda. Erga o escudo quando a esfera se aproximar para devolvê-la. Manter a guarda reduz o dano.', espera: 'escudo', dica: 'Erga o escudo com {tecla.escudo} pouco antes de a esfera chegar' },
    { q: 'mestre', t: 'Esta noite eu libero dois dos seus poderes. Mostre que a sua chama obedece.', espera: 'poderQ', dica: '{tecla.q} para o primeiro poder' },
    { q: 'mestre', t: 'Bom. Agora o outro.', espera: 'poderE', dica: '{tecla.e} para o segundo poder' },
    { q: 'mestre', t: 'Tudo o que você carrega fica na sua ficha. Consulte-a quando tiver dúvida.', espera: 'ficha', dica: '{tecla.ficha} abre a ficha do herói' }
  ],
  semente: [
    { q: 'mestre', t: 'Sabe por que treinamos todo dia, há tantos anos? Por causa do que dorme sob a Montanha.' },
    { q: 'mestre', t: 'Morvath, o Devorador. Ele se alimenta de almas. Há mil anos quase engoliu o mundo inteiro.' },
    { q: 'mestre', t: 'Quatro heróis o derrubaram, mas não conseguiram matá-lo. Prenderam-no com as próprias almas.' },
    { q: 'mestre', t: 'Esse selo são as quatro chamas: Arcana, Fúria, Vento e Terra. Você é herdeiro da {chama}.' },
    { q: 'mestre', t: 'O selo enfraquece. Por isso, esta noite, pela primeira vez em mil anos, as quatro chamas estão aqui, juntas.' },
    { q: 'heroi', t: 'Juntas? Mas a Ordem sempre disse que separadas ninguém consegue abrir o selo.' },
    { q: 'mestre', t: 'E separadas ninguém consegue reforçá-lo. É um risco. Só a Ordem sabe deste rito.' },
    { q: 'mestre', t: '...Pelo menos era o que eu achava.' }      // gancho: alguém da Ordem vazou o rito
  ],
  ataque: [
    { q: 'narrador', t: 'Os sinos do templo param de tocar. Todos ao mesmo tempo.' },
    { q: 'arauto', t: 'Ele tem fome, velho. E vocês trouxeram o banquete inteiro para um lugar só.' },
    { q: 'mestre', t: 'Os Sem-Rosto! {heroi}, fique às minhas costas e não pare de lutar!' }
    // começam as ondas
  ],
  duranteOndas: [   // falas curtas entre ondas, em ordem
    { q: 'mestre', t: 'Eles vêm de todas as portas! Segure o lado esquerdo!' },
    { q: 'mestre', t: 'Use os poderes, não economize nada!' },
    { q: 'mestre', t: 'Não são dezenas... são centenas. Como sabiam do rito?' },
    { q: 'arauto', t: 'As outras chamas já são nossas. Falta uma.' }
  ],
  morteDoMestre: [  // dispara quando o Arauto entra
    { q: 'arauto', t: 'Chega de brincar.' },
    { q: 'narrador', t: 'Uma lâmina de sombra atravessa o Mestre Eldrin.' },
    { q: 'mestre', t: '{heroi}... venha. Rápido.' },
    { q: 'mestre', t: 'Eles levaram três chamas. A última eu escondo em você. Enquanto viver, ela vive.' },
    { q: 'mestre', t: 'Não confie em quem não mostra o rosto. Nem em quem mostra rápido demais.' }   // semente da traição
  ],
  desmaio: [
    { q: 'heroi', t: 'São muitos... não consigo...' },
    { q: 'arauto', t: 'Não matem. A chama morre com ele. Levem para as celas.' }
  ]
};

/* ---------------------------------------------------------------------
   MAPAS: fala de entrada e fala antes do chefe
   'entrada' toca ao entrar no mapa; 'chefe.antes' ao abrir a sala do chefe;
   'chefe.depois' quando o chefe morre.
   --------------------------------------------------------------------- */
const MAPAS = {
  prisao: {
    cap: 'cap1', nome: 'A Prisão', sub: 'Acordar acorrentado',
    entrada: [
      { q: 'narrador', t: 'Você acorda numa cela úmida. O peito queima por dentro: a {chama} ainda está lá.' },
      { q: 'heroi', t: 'O Mestre... não. Agora não. Primeiro eu saio daqui.' },
      { q: 'narrador', t: 'Os poderes que ele liberou se apagaram com o choque. Só restou a arma.' }
    ],
    chefe: { id: 'grosk', nome: 'Grosk, o Carcereiro',
      antes: [
        { q: 'chefe', t: 'O preso que vale ouro. Os mascarados pediram você vivo.' },
        { q: 'chefe', t: 'Não disseram nada sobre inteiro.' } ],
      depois: [ { q: 'heroi', t: 'A chave dele leva aos esgotos. Melhor que a porta da frente.' } ] }
  },
  esgotos: {
    cap: 'cap1', nome: 'Os Esgotos', sub: 'O caminho que ninguém vigia',
    entrada: [
      { q: 'narrador', t: 'Água até os tornozelos e um cheiro que gruda na roupa.' },
      { q: 'heroi', t: 'Os túneis descem para o lado da velha cripta da Ordem. Se ainda houver alguém fiel, é lá.' }
    ],
    chefe: { id: 'vexa', nome: 'Vexa, a Mãe dos Ratos',
      antes: [ { q: 'narrador', t: 'Milhares de olhos vermelhos se acendem na escuridão. Algo enorme se mexe no meio deles.' } ],
      depois: [ { q: 'heroi', t: 'Uma grade antiga com o símbolo da Ordem. A cripta.' } ] }
  },
  cripta: {
    cap: 'cap1', nome: 'A Cripta', sub: 'Onde dormem os Quatro',
    entrada: [
      { q: 'narrador', t: 'Quatro sarcófagos, cada um com uma chama esculpida na tampa. A {chama} pulsa quando você chega perto.' },
      { q: 'heroi', t: 'O túmulo dos heróis antigos. Os cultistas também chegaram aqui.' }
    ],
    chefe: { id: 'vorhak', nome: 'Vorhak, o Guardião da Cripta',
      antes: [
        { q: 'chefe', t: 'Eu guardei estes mortos por trezentos anos. E Ele sussurrou para mim a cada noite.' },
        { q: 'chefe', t: 'Agora eu escuto. Me dê a chama, herdeiro.' } ],
      depois: [ { q: 'narrador', t: 'Os sarcófagos se iluminam. Uma luz fria se ergue deles.' } ] }
    // depois do chefe toca STORY.eco (o espírito)
  },
  minas: {
    cap: 'cap2', nome: 'As Minas Fundas', sub: 'Cavando até o Devorador',
    entrada: [
      { q: 'narrador', t: 'Picaretas batem sem parar. Mineiros acorrentados cavam sob o olhar de homens sem rosto.' },
      { q: 'heroi', t: 'Estão cavando um túnel até a Montanha. Pelo lado de baixo.' }
    ],
    chefe: { id: 'durgan', nome: 'Capataz Durgan',
      antes: [
        { q: 'chefe', t: 'Cada mineiro que morre aqui vira comida para Ele. Nada se perde.' },
        { q: 'chefe', t: 'Você vai render mais que todos juntos.' } ],
      depois: [ { q: 'narrador', t: 'As correntes dos mineiros caem. Um deles aponta para baixo: "A forja. Eles levaram uma chama para a forja."' } ] }
  },
  lava: {
    cap: 'cap2', nome: 'As Cavernas de Lava', sub: 'Onde o aço derrete',
    entrada: [
      { q: 'narrador', t: 'O calor fecha a garganta. Lá no fundo, um martelo gigante bate no ritmo de um coração.' },
      { q: 'heroi', t: 'A chama roubada está sendo usada para alimentar alguma coisa ali embaixo.' }
    ],
    chefe: { id: 'ignar', nome: 'Ignar, o Titã da Forja',
      antes: [
        { q: 'narrador', t: 'Correntes de sombra prendem Ignar à bigorna. Os mascarados o obrigam a forjar.' },
        { q: 'chefe', t: 'MAIS FOGO. ELES SEMPRE QUEREM MAIS FOGO.' } ],
      depois: [ { q: 'chefe', t: 'Livre... A chama não está aqui. O Mascarado do Lago levou. Vá.' } ] }
  },
  lago: {
    cap: 'cap2', nome: 'O Lago Subterrâneo', sub: 'Águas negras e imóveis',
    entrada: [
      { q: 'narrador', t: 'Um lago sem fundo, liso como vidro. Lá no meio, uma luz de chama treme debaixo da água.' },
      { q: 'heroi', t: 'A {chamaG1}. Ela está chamando por mim.' }
    ],
    chefe: { id: 'nhal', nome: 'Nhal, a Máscara Afogada', general: 1,
      antes: [
        { q: 'chefe', t: 'O primeiro general de Morvath te dá as boas-vindas, herdeiro.' },
        { q: 'chefe', t: 'Mergulhe. Lá embaixo a chama é sua. E o seu último fôlego também.' } ],
      depois: [
        { q: 'narrador', t: 'A {chamaG1} sobe da água e se junta à sua. Você sente um poder novo despertar.' },
        { q: 'heroi', t: 'Uma de volta. Faltam duas. E há luz de verdade lá em cima.' } ] }
  },
  aurora: {
    cap: 'cap3', nome: 'A Passagem da Aurora', sub: 'Lá em cima, a luz do dia',
    entrada: [
      { q: 'narrador', t: 'Um vento frio desce por uma fenda. Depois de tantos dias, cheiro de céu.' },
      { q: 'heroi', t: 'Se a superfície estiver como eu temo, o tempo está acabando.' }
    ],
    chefe: { id: 'ixara', nome: 'Ixara, a Rainha Tecelã',
      antes: [ { q: 'narrador', t: 'Uma teia gigante fecha a saída. Ela pulsa, e alguma coisa grande desce dela.' } ],
      depois: [ { q: 'narrador', t: 'A teia cai e a luz do sol entra inteira. Você precisa cobrir os olhos.' } ] }
  },
  floresta: {
    cap: 'cap3', nome: 'A Floresta Antiga', sub: 'O mundo já mudou',
    entrada: [
      { q: 'narrador', t: 'A floresta está doente. Veias negras correm pelos troncos, todas na direção da Montanha.' },
      { q: 'heroi', t: 'Ele já está bebendo do mundo, mesmo preso. Quanto mais o selo enfraquece, mais rápido.' }
    ],
    chefe: { id: 'sylvara', nome: 'Sylvara, a Árvore Corrompida',
      antes: [
        { q: 'chefe', t: 'Eu protegi esta floresta por dez mil anos.' },
        { q: 'chefe', t: 'Ele me prometeu que eu nunca mais iria murchar.' } ],
      depois: [ { q: 'chefe', t: 'Obrigada... As ruínas dos elfos, a leste. Eles sabem para onde os mascarados foram.' } ] }
  },
  ruinas: {
    cap: 'cap3', nome: 'As Ruínas Élficas', sub: 'Os últimos que se lembram',
    entrada: [
      { q: 'narrador', t: 'Torres brancas cobertas de musgo. Flechas apontam para você de todas as janelas.' },
      { q: 'heroi', t: 'Abaixem os arcos. Sou herdeiro da Ordem. Estou atrás dos Sem-Rosto, como vocês.' }
    ],
    chefe: { id: 'thalor', nome: 'Thalor, o Arquimago Caído',
      antes: [
        { q: 'chefe', t: 'Os elfos guardaram segredos por séculos. Eu só os vendi para quem pagou melhor.' },
        { q: 'chefe', t: 'O pântano espera por você, herdeiro. Mas você não vai chegar lá.' } ],
      depois: [ { q: 'heroi', t: 'Ele traiu o próprio povo. Quantos mais fizeram o mesmo?' } ] }
  },
  pantano: {
    cap: 'cap3', nome: 'O Pântano das Máscaras', sub: 'Onde os Sem-Rosto nascem',
    entrada: [
      { q: 'narrador', t: 'Máscaras brancas boiam na lama. Aqui os Sem-Rosto deixam o próprio rosto para trás.' },
      { q: 'heroi', t: 'A {chamaG2} está perto. Dá para sentir o calor dela através da névoa.' }
    ],
    chefe: { id: 'vespera', nome: 'Véspera, a Máscara Pútrida', general: 2,
      antes: [
        { q: 'chefe', t: 'Você confia em quem anda ao seu lado, herdeiro?' },
        { q: 'chefe', t: 'Que bonito. Nós também confiamos.' } ],          // reforça a paranoia
      depois: [
        { q: 'narrador', t: 'A {chamaG2} se liberta da lama e volta para você.' },
        { q: 'heroi', t: 'Falta uma. O último general está indo para a Montanha.' } ] }
  },
  /* -------- Capítulo 4, Rota A: Vila e Templo do Deserto -------- */
  vila: {
    cap: 'cap4', rota: 'A', nome: 'A Vila de Cinzas', sub: 'O que acontece se você falhar',
    entrada: [
      { q: 'narrador', t: 'Uma vila inteira parada no meio do gesto. As pessoas andam, mas os olhos estão vazios.' },
      { q: 'heroi', t: 'Ele comeu as almas deles e deixou os corpos. É isso que espera o mundo inteiro.' }
    ],
    chefe: { id: 'hollis', nome: 'Hollis, o Pastor das Cinzas',
      antes: [
        { q: 'chefe', t: 'Meu rebanho dorme em paz. Sem fome, sem medo, sem nada.' },
        { q: 'chefe', t: 'Junte-se a eles. Dói só no começo.' } ],
      depois: [ { q: 'narrador', t: 'Alguns aldeões piscam. Um deles chora. Nem todos estavam perdidos.' } ] }
  },
  deserto: {
    cap: 'cap4', rota: 'A', nome: 'O Templo do Deserto', sub: 'Como os Quatro fizeram o selo',
    entrada: [
      { q: 'narrador', t: 'Areia até onde a vista alcança e um templo que os Quatro ergueram antes da última batalha.' },
      { q: 'heroi', t: 'Se existe um jeito de refazer o selo sem repetir o que eles fizeram, está escrito aqui.' }
    ],
    chefe: { id: 'kesh', nome: 'Kesh, a Máscara Vazia', general: 3,
      antes: [
        { q: 'chefe', t: 'Você leu as paredes? Então sabe o preço. Uma alma por chama.' },
        { q: 'chefe', t: 'Eu te poupo da escolha.' } ],
      depois: [
        { q: 'narrador', t: 'A {chamaG3} volta para você. As quatro queimam juntas pela primeira vez desde a noite do templo.' },
        { q: 'heroi', t: 'O Cume. Agora.' } ] }
  },
  /* -------- Capítulo 4, Rota B: Geleira e Desfiladeiro -------- */
  geleira: {
    cap: 'cap4', rota: 'B', nome: 'A Geleira Eterna', sub: 'Onde o primeiro herói caiu',
    entrada: [
      { q: 'narrador', t: 'Gelo azul, vento que corta a pele. Presa no gelo, uma figura de armadura antiga segura uma brasa que ainda brilha.' },
      { q: 'heroi', t: 'Um dos Quatro. Ele não chegou ao Cume. E a brasa dele nunca se apagou.' }
    ],
    chefe: { id: 'skarn', nome: 'Skarn, o Wyrm de Gelo',
      antes: [ { q: 'narrador', t: 'O gelo racha debaixo dos seus pés. Algo dormiu mil anos em cima daquela brasa.' } ],
      depois: [
        { q: 'narrador', t: 'Você toma a Fagulha Primordial. Um pedaço da alma de um dos Quatro, ainda acesa.' },
        { q: 'eco', t: 'Use-a bem. Ela vale uma chama inteira na hora certa.' } ] }
  },
  desfiladeiro: {
    cap: 'cap4', rota: 'B', nome: 'O Desfiladeiro das Tempestades', sub: 'A trilha que ninguém volta',
    entrada: [
      { q: 'narrador', t: 'Uma trilha estreita entre dois abismos. Raios caem a cada poucos segundos.' },
      { q: 'heroi', t: 'É o caminho mais curto para o Cume. É por aqui que o último general vai passar.' }
    ],
    chefe: { id: 'kesh', nome: 'Kesh, a Máscara Vazia', general: 3,
      antes: [
        { q: 'chefe', t: 'Ninguém segue a trilha das tempestades. Ou você é muito corajoso ou muito tolo.' },
        { q: 'chefe', t: 'Aqui em cima não tem ninguém para te ouvir gritar.' } ],
      depois: [
        { q: 'narrador', t: 'A {chamaG3} volta para você. As quatro queimam juntas pela primeira vez desde a noite do templo.' },
        { q: 'heroi', t: 'O Cume está logo ali, acima das nuvens.' } ] }
  },
  /* -------- Final -------- */
  cume: {
    cap: 'cap4', nome: 'O Cume da Montanha', sub: 'Onde o selo respira',
    entrada: [
      { q: 'narrador', t: 'No topo do mundo, um círculo de pedra rachado. Lá dentro, algo enorme abre um olho.' },
      { q: 'morvath', t: 'Mil anos. E me mandam uma criança com quatro velas.' }
    ],
    chefe: { id: 'morvath', nome: 'Morvath, o Devorador',
      antes: [
        { q: 'morvath', t: 'Seu mestre morreu me olhando. Os Quatro morreram me olhando.' },
        { q: 'morvath', t: 'Venha, herdeiro. Me alimente.' } ],
      // fases: 66% e 33% de vida
      fase2: [ { q: 'morvath', t: 'Você sente? Cada golpe meu leva um pedaço da sua alma.' } ],
      fase3: [ { q: 'morvath', t: 'O selo cede! Eu sinto o vento do mundo!' } ],
      depois: []   // abre a escolha final (STORY.finais)
    }
  }
};

/* ---------------------------------------------------------------------
   O ESPÍRITO DA CRIPTA (depois de Vorhak) e o NPC da Cripta (Irmão Caius)
   --------------------------------------------------------------------- */
const ECO = {
  // toca depois de derrotar Vorhak, antes do portal para as Minas
  revelacao: [
    { q: 'eco', t: 'Herdeiro. Nós somos o que restou dos Quatro. Falamos com uma só voz.' },
    { q: 'eco', t: 'Selamos Morvath com as nossas almas. As chamas que vocês guardam são o que sobrou de nós.' },
    { q: 'eco', t: 'Três foram roubadas. Três generais Sem-Rosto as levam para o Cume, por caminhos diferentes.' },
    { q: 'eco', t: 'Se as quatro chegarem juntas nas mãos erradas, o selo abre. Nas suas mãos, ele pode ser refeito.' },
    { q: 'eco', t: 'Seus poderes se apagaram quando a chama se escondeu. Os grimórios da Ordem vão te ensinar de novo.' },
    { q: 'eco', t: 'Cuidado. Os Sem-Rosto podem vestir qualquer rosto. Até um rosto amigo.' }
  ],
  // pergunta opcional que o jogador pode fazer (menu de 2 opções)
  perguntas: {
    'Por que não o mataram?': [ { q: 'eco', t: 'Porque ele é feito de almas. Para destruí-lo, é preciso queimar todas as quatro de uma vez.' } ],
    'Quem nos traiu?':        [ { q: 'eco', t: 'Não vemos rostos. Só fome. E há fome perto de você.' } ]
  }
};

/* Sussurros de Morvath em salas calmas (aleatório, 1 por mapa a partir do cap. 3) */
const SUSSURROS = [
  { q: 'morvath', t: 'Um de vocês já é meu. Sempre foi.' },
  { q: 'morvath', t: 'Seu mestre gritou o seu nome no fim. Quer saber o resto?' },
  { q: 'morvath', t: 'Cada chama que você recupera fica mais perto de mim.' },
  { q: 'morvath', t: 'Eles vão te abandonar. Todos abandonam.' }
];

/* ---------------------------------------------------------------------
   COMPANHEIROS E TRAIÇÃO
   --------------------------------------------------------------------- */
const COMPANHEIROS_REGRAS = {
  maxNoGrupo: 2,                // se cheio, o novo pede para trocar por um atual
  escalaDano: 0.6,              // 60% do dano de um jogador; não aumentam monstros
  reviver: { segundos: 15 },    // caído: um jogador perto revive; passou o tempo, morre de vez
  persistencia: 'Estado dos companheiros salvo no início de cada capítulo (volta junto se o grupo morrer).',
  // Como o NPC se oferece: aparece numa sala calma (ou depois do chefe), fala a oferta,
  // e o jogador escolhe "Aceitar" ou "Recusar" (dois botões, J1 decide).
  sorteioTraidor: {
    quando: 'no início da partida (seed salvo junto do capítulo)',
    elegiveis: ['sela', 'caius', 'bram', 'aelin'],      // só quem aparece antes do cap. 4
    peso: { sela: 1, caius: 1, bram: 1, aelin: 1 },
    // Dorn e Yssa nunca traem: chegam tarde demais para dar pistas justas.
  },
  gatilhoTraicao: {
    onde: 'primeira sala de combate do Capítulo 4 (Vila ou Geleira), no início da 2ª onda',
    condicao: 'o traidor está no grupo e o grupo tem pelo menos 2 chamas recuperadas',
    acao: 'tira a máscara, rouba a última chama recuperada e corre para a porta de saída da sala',
    fuga: { segundos: 25, vidaMult: 2.5, chefinho: true },
    // Matar antes de fugir: chama volta. Se fugir: a chama vai para o Cume e o traidor
    // reaparece lá como fase extra antes de Morvath, com a chama dando poder a ele.
    fugiu: 'perde a chama até derrotar o traidor no Cume; final Destruir fica bloqueado (salvo com a Fagulha)'
  },
  confrontar: {
    // Em qualquer sala calma com fonte, o J1 pode "Confrontar" um companheiro.
    acerto: 'o traidor se revela ali mesmo e luta sozinho (sem chama roubada, vida x1.5). Recompensa: relíquia.',
    erro: 'o inocente fica ofendido e vai embora. Não volta. Só dá para confrontar 1 vez por capítulo.'
  },
  pistasGerais: [
    // pistas mecânicas, iguais para qualquer traidor (as mais confiáveis)
    'Cultistas e Sem-Rosto evitam mirar no traidor (30% menos ataques nele). Atento, dá para notar.',
    'O traidor causa só metade do dano em Sem-Rosto e cultistas. Nos outros monstros, dano normal.',
    'O traidor nunca bebe da fonte de cura nem passa pelo círculo dela.',
    'Quando o traidor fica perto do herói, o ícone da chama no HUD treme de leve.'
  ],
  recusaDoTraidor: 'se o traidor for recusado, ele aparece mascarado como inimigo de elite na 1ª sala de combate do cap. 4, sem roubar nada.'
};

const COMPANHEIROS = {
  sela: {
    nome: 'Sela', titulo: 'a ladra da cela ao lado', aparece: { mapa: 'esgotos', onde: 'sala calma do meio' },
    podeTrair: true, attr: { hp: 90, dano: 9, vel: 8.2, arma: 'adagas', estilo: 'corpo a corpo rápido, ataca pelas costas', habilidade: 'Bomba de fumaça: cega inimigos em área a cada 12 s' },
    oferta: [ { q: 'sela', t: 'Te ouvi gritando na cela. Eu conheço esses túneis melhor que os ratos.' },
              { q: 'sela', t: 'Eu te tiro daqui, você me protege. Justo?' } ],
    aceita: [ { q: 'sela', t: 'Ótimo. E não fica me olhando assim, eu só roubo de quem tem.' } ],
    recusa: { efeito: 'rouba 30% do ouro do grupo e some (não luta).',
              fala: [ { q: 'sela', t: 'Tudo bem. Vou levar só um pouquinho pela consideração.' } ] },
    conversas: [ // uma por mapa, em salas calmas, enquanto estiver no grupo
      { q: 'sela', t: 'Já roubei de nobre, de padre e de mago. Nunca de um herói. Fica a dica.' },
      { q: 'sela', t: 'Eu tinha uma irmã. Os mascarados levaram ela para as minas.' } ],
    pistaTraidor: [ { q: 'sela', t: 'Calma, o Arauto não mata quem é útil... quer dizer, é o que dizem.' } ],
    pistaFalsa:   [ { q: 'sela', t: 'Achei essa máscara branca num cultista morto. Vale um bom dinheiro.' } ],
    revelacao:    [ { q: 'sela', t: 'Nada pessoal. Ele prometeu devolver a minha irmã.' } ],
    morte:        [ { q: 'sela', t: 'Pelo menos... uma vez... roubei para o lado certo.' } ],
    epilogo: { viva: 'Sela voltou às minas e tirou a irmã de lá.', traiu: 'Sela nunca mais foi vista. Dizem que ainda procura a irmã.' }
  },
  caius: {
    nome: 'Irmão Caius', titulo: 'último monge da Cripta', aparece: { mapa: 'cripta', onde: 'sala calma com fonte' },
    podeTrair: true, attr: { hp: 110, dano: 6, vel: 6.4, arma: 'cajado de luz', estilo: 'suporte de média distância', habilidade: 'Prece: cura 15% da vida do grupo a cada 20 s' },
    oferta: [ { q: 'caius', t: 'Herdeiro! Graças às chamas. Fugi quando o templo caiu e vim avisar os mortos.' },
              { q: 'caius', t: 'Minhas preces ainda curam. Deixe-me servir à Ordem uma última vez.' } ],
    aceita: [ { q: 'caius', t: 'Que os Quatro nos guiem. Eu fico atrás, com as orações.' } ],
    recusa: { efeito: 'fica rezando na cripta. Se o grupo voltar a passar por lá (morte), ele foi morto pelos cultistas.',
              fala: [ { q: 'caius', t: 'Então eu rezo por você daqui. Vá com a luz.' } ] },
    conversas: [
      { q: 'caius', t: 'Eu servi ao Mestre Eldrin por vinte anos. Ele falava de você com orgulho.' },
      { q: 'caius', t: 'A Ordem tinha segredos até de nós, os monges. Talvez isso tenha nos matado.' } ],
    pistaTraidor: [ { q: 'caius', t: 'O rito era para ser à meia-noite, mas eles atacaram antes. Como se soubessem do horário...' },
                    { q: 'caius', t: 'Não, eu nunca tinha visto o Arauto antes. Por que a pergunta?' } ],  // ninguém perguntou
    pistaFalsa:   [ { q: 'caius', t: 'Eu deveria estar no templo naquela noite. Pedi licença para visitar a cripta. Sorte... ou covardia.' } ],
    revelacao:    [ { q: 'caius', t: 'Vinte anos servindo a velhos que escondiam tudo. Ele me ofereceu respostas.' } ],
    morte:        [ { q: 'caius', t: 'Diga aos Quatro... que um monge ficou até o fim.' } ],
    epilogo: { viva: 'Caius reconstruiu o Templo do Véu e reabriu a Ordem a quem quisesse aprender.', traiu: 'O nome de Caius foi raspado das paredes da cripta.' }
  },
  bram: {
    nome: 'Bram', titulo: 'mineiro libertado', aparece: { mapa: 'minas', onde: 'depois do chefe' },
    podeTrair: true, attr: { hp: 170, dano: 12, vel: 6.0, arma: 'picareta', estilo: 'tanque corpo a corpo', habilidade: 'Desabamento: atordoa em área à frente a cada 14 s' },
    oferta: [ { q: 'bram', t: 'Trinta anos cavando pedra e três semanas cavando para um demônio.' },
              { q: 'bram', t: 'Me deixa ir junto. Quero ver a cara desses mascarados quando a gente chegar.' } ],
    aceita: [ { q: 'bram', t: 'Boa. Eu vou na frente. Pedra eu conheço, o que vier atrás é com você.' } ],
    recusa: { efeito: 'vai sozinho. O grupo encontra o corpo dele na primeira sala das Cavernas de Lava (fala curta).',
              fala: [ { q: 'bram', t: 'Então eu vou sozinho. Já cavei sozinho a vida inteira.' } ],
              depoisNaLava: [ { q: 'heroi', t: 'Bram... Ele chegou mais longe que eu pensava.' } ] },
    conversas: [
      { q: 'bram', t: 'Minha mulher dizia que eu tinha pedra na cabeça. Agora tenho certeza.' },
      { q: 'bram', t: 'Aqueles túneis... eles iam dar direto embaixo do Cume. Mais um mês e tinham chegado.' } ],
    pistaTraidor: [ { q: 'bram', t: 'Os mascarados pagavam bem os capatazes. Comida quente, cama... foi o que me contaram.' },
                    { q: 'bram', t: 'Engraçado, os cultistas nunca vinham para o meu lado do túnel.' } ],
    pistaFalsa:   [ { q: 'bram', t: 'Eu fiz um acordo com o capataz uma vez. Pão em troca de silêncio. Não me orgulho.' } ],
    revelacao:    [ { q: 'bram', t: 'Trinta anos de pedra e ninguém nunca me ofereceu nada. Ele ofereceu para sempre.' } ],
    morte:        [ { q: 'bram', t: 'Enterra... embaixo de pedra boa.' } ],
    epilogo: { viva: 'Bram selou as minas com as próprias mãos para ninguém mais cavar até lá.', traiu: 'As minas desabaram sobre Bram. Ninguém foi buscar.' }
  },
  aelin: {
    nome: 'Aelin', titulo: 'sentinela élfica', aparece: { mapa: 'ruinas', onde: 'sala de entrada' },
    podeTrair: true, attr: { hp: 95, dano: 11, vel: 7.6, arma: 'arco longo', estilo: 'distância, prioriza inimigos fortes', habilidade: 'Flecha de Raiz: prende um inimigo no chão por 3 s a cada 10 s' },
    oferta: [ { q: 'aelin', t: 'Thalor nos traiu e levou os mapas da Montanha. O meu povo me mandou junto com você.' },
              { q: 'aelin', t: 'Eu conheço as trilhas daqui até o Cume. Você não chega lá sem mim.' } ],
    aceita: [ { q: 'aelin', t: 'Mantenha distância e não atrapalhe a minha linha de tiro.' } ],
    recusa: { efeito: 'os elfos acham que você é Sem-Rosto: Aelin e 2 arqueiros élficos lutam contra o grupo na próxima sala de combate das Ruínas.',
              fala: [ { q: 'aelin', t: 'Quem recusa a ajuda dos elfos tem algo a esconder. Arqueiros!' } ] },
    conversas: [
      { q: 'aelin', t: 'Os elfos vivem muito. Eu vi a Montanha brilhar quando os Quatro morreram. Eu era criança.' },
      { q: 'aelin', t: 'Thalor foi meu mestre. Talvez traição seja algo que se aprende.' } ],
    pistaTraidor: [ { q: 'aelin', t: 'Mil anos é muito tempo para ficar preso. Às vezes eu me pergunto se Ele merece.' },
                    { q: 'aelin', t: 'O Cume tem três trilhas. Eu já disse a quem precisava saber.' } ],
    pistaFalsa:   [ { q: 'aelin', t: 'Eu visitei Thalor na prisão dos elfos antes de ele fugir. Ninguém sabe disso.' } ],
    revelacao:    [ { q: 'aelin', t: 'Vocês humanos morrem em cem anos. Eu vou viver para sempre ao lado Dele.' } ],
    morte:        [ { q: 'aelin', t: 'Leve meu arco... para as ruínas. Ele sabe o caminho de casa.' } ],
    epilogo: { viva: 'Aelin voltou às ruínas e ensinou aos elfos a confiar de novo nos humanos.', traiu: 'Os elfos apagaram o nome de Aelin das torres.' }
  },
  dorn: {
    nome: 'Dorn', titulo: 'mercenário sem bandeira', aparece: { mapa: 'vila', onde: 'sala calma, ao lado do mercador' }, rota: 'A',
    podeTrair: false, custoOuro: 60, attr: { hp: 150, dano: 14, vel: 6.8, arma: 'espadão', estilo: 'corpo a corpo de dano alto', habilidade: 'Golpe Giratório: dano em volta a cada 9 s' },
    oferta: [ { q: 'dorn', t: 'Sessenta moedas e eu luto até o Cume. Barato, considerando para onde você vai.' } ],
    aceita: [ { q: 'dorn', t: 'Contrato fechado. Eu não pergunto, você não explica.' } ],
    recusa: { efeito: 'os Sem-Rosto contratam Dorn: ele aparece como inimigo de elite numa sala de combate do Templo do Deserto.',
              fala: [ { q: 'dorn', t: 'Sem problema. Alguém sempre paga.' } ] },
    conversas: [ { q: 'dorn', t: 'Já lutei por reis e por ladrões. A diferença é só o tamanho da bolsa.' } ],
    morte:   [ { q: 'dorn', t: 'Foi... um bom contrato.' } ],
    epilogo: { viva: 'Dorn gastou cada moeda numa taverna e contou essa história de graça.' }
  },
  yssa: {
    nome: 'Yssa', titulo: 'exploradora das neves', aparece: { mapa: 'geleira', onde: 'sala de entrada' }, rota: 'B',
    podeTrair: false, attr: { hp: 115, dano: 10, vel: 7.4, arma: 'lança de gelo', estilo: 'média distância, deixa lento', habilidade: 'Nevasca: congela inimigos em volta a cada 16 s' },
    oferta: [ { q: 'yssa', t: 'Ninguém sobe a Geleira sem guia. Eu subo há quinze anos. Você precisa de mim.' } ],
    aceita: [ { q: 'yssa', t: 'Pise onde eu piso. O gelo daqui tem fome.' } ],
    recusa: { efeito: 'vai embora, mas deixa marcado no minimapa onde fica a sala do tesouro.',
              fala: [ { q: 'yssa', t: 'Teimoso. Pelo menos leve isto. É o mapa das fendas.' } ] },
    conversas: [ { q: 'yssa', t: 'Meu pai achou o herói congelado anos atrás. Disse que ele ainda sorria.' } ],
    morte:   [ { q: 'yssa', t: 'Me deixe aqui... o gelo cuida dos seus.' } ],
    epilogo: { viva: 'Yssa levou o corpo do herói congelado de volta para a cripta, ao lado dos outros três.' }
  }
};

/* ---------------------------------------------------------------------
   ENCRUZILHADA DO CAPÍTULO 4: escolha de rota (depois do Pântano)
   --------------------------------------------------------------------- */
const ROTAS = {
  encruzilhada: [
    { q: 'narrador', t: 'Do alto do pântano dá para ver a Montanha. Dois caminhos levam até ela.' },
    { q: 'heroi', t: 'Pela vila e pelo deserto é mais longe, mas mais seguro. Pela geleira e pelo desfiladeiro é suicídio... ou a vitória.' }
  ],
  A: {
    nome: 'A Trilha das Cinzas', mapas: ['vila', 'deserto'],
    resumo: 'Mais história, mercador e companheiro de aluguel. Menos perigo.',
    vantagens: [
      'Monstros com 85% da força normal nos dois mapas.',
      'Mercador na Vila com 25% de desconto e uma fonte extra de cura.',
      'Dorn, o mercenário, pode ser contratado.',
      'O Templo revela o rito: no final Selar, um companheiro vivo pode se sacrificar no seu lugar.',
      'Entra no Cume com vida cheia.'
    ],
    desvantagens: [
      'Recompensas normais: nenhuma relíquia extra, armas só até onde já estiverem.',
      'Sem a Fagulha Primordial: se o traidor fugir com uma chama, o final Destruir fica fechado.'
    ]
  },
  B: {
    nome: 'A Trilha das Tempestades', mapas: ['geleira', 'desfiladeiro'],
    resumo: 'Mais difícil e mais curta em salas calmas. Recompensas melhores e a Fagulha Primordial.',
    vantagens: [
      'Fagulha Primordial (Geleira): conta como uma chama no final. Permite Destruir mesmo se o traidor fugiu.',
      'Cada sala de combate dá 2 escolhas de recompensa em vez de 1.',
      'Uma relíquia garantida no meio do Desfiladeiro.',
      'Arma sobe direto para o nível 3 no primeiro baú de arma.',
      'Yssa, a exploradora, pode entrar no grupo.'
    ],
    desvantagens: [
      'Monstros com 130% da força. Uma onda extra em cada sala de combate.',
      'Geleira: chão escorregadio e nevasca que tira visão. Desfiladeiro: raios que caem em pontos marcados no chão.',
      'Sem mercador e só uma fonte de cura nos dois mapas.',
      'Sem a revelação do rito: no final Selar, quem se sacrifica é sempre o herói.'
    ]
  },
  convergem: 'cume'
};

/* ---------------------------------------------------------------------
   FINAIS. Escolha depois de Morvath cair a 0 de vida (dois botões).
   Destruir só aparece se: 4 chamas em mãos (a Fagulha cobre 1 faltando).
   --------------------------------------------------------------------- */
const FINAIS = {
  escolha: [
    { q: 'eco', t: 'Herdeiro, as quatro chamas respondem a você. Escolha.' },
    { q: 'eco', t: 'Refaça o selo, como nós fizemos, e uma alma fica aqui para sempre.' },
    { q: 'eco', t: 'Ou queime as quatro de uma vez e apague Morvath. Se faltar força, o fogo leva o mundo junto.' }
  ],
  selar: {
    nome: 'O Novo Selo', requisito: 'sempre disponível',
    falas: [
      { q: 'heroi', t: 'O Mestre deu a vida para eu chegar aqui. Eu dou a minha para ninguém mais precisar.' },
      { q: 'morvath', t: 'Mais mil anos, então. Eu sei esperar. E vocês sempre esquecem.' },
      { q: 'narrador', t: 'A luz das quatro chamas fecha o círculo. Lá embaixo, a floresta respira de novo.' },
      { q: 'narrador', t: 'Na parede da cripta, agora, há cinco nomes.' }
    ],
    // Rota A + companheiro vivo: ele pode tomar o lugar do herói
    sacrificioDoCompanheiro: [
      { q: 'narrador', t: '{companheiro} segura o seu braço antes que você entre no círculo.' },
      { q: 'narrador', t: '"Você ainda tem uma Ordem para reconstruir. Eu não." E entra no seu lugar.' },
      { q: 'narrador', t: 'Na parede da cripta, agora, há cinco nomes. E um deles não é o seu.' }
    ]
  },
  destruir: {
    nome: 'A Última Chama', requisito: '4 chamas no grupo (ou 3 + Fagulha Primordial)',
    falas: [
      { q: 'heroi', t: 'Mil anos de vigília bastam. Ninguém mais vai morrer de guarda.' },
      { q: 'morvath', t: 'Não! Vocês vão queimar comigo! Todos vocês!' },
      { q: 'narrador', t: 'As quatro chamas viram uma só. Por um instante a Montanha brilha mais que o sol.' },
      { q: 'narrador', t: 'Quando a luz passa, o círculo está vazio. Pela primeira vez em mil anos, não há nada lá embaixo.' },
      { q: 'eco', t: 'Obrigado, herdeiro. Agora podemos descansar.' }
    ]
  },
  // epílogo: uma linha por companheiro (vivo / morto / traidor), depois créditos
  epilogoMorto: '{companheiro} não viu o fim da jornada, mas a jornada não acabaria sem {companheiro}.'
};

/* ---------------------------------------------------------------------
   AUXILIARES
   --------------------------------------------------------------------- */
const HEROI_CHAMA = { kael: 'arcana', nyra: 'furia', lira: 'vento', toran: 'terra' };

/* Chamas da partida: a do J1 fica com ele; as outras 3 vão para os generais, nesta ordem. */
function montarChamas(heroiJ1) {
  const minha = HEROI_CHAMA[heroiJ1] || 'arcana';
  const outras = ['arcana', 'furia', 'vento', 'terra'].filter(c => c !== minha);
  return { j1: minha, g1: outras[0], g2: outras[1], g3: outras[2] };
}

/* Sorteio do traidor (use a seed da partida para ser reproduzível). */
function sortearTraidor(rand) {
  rand = rand || Math.random;
  const R = COMPANHEIROS_REGRAS.sorteioTraidor, lista = R.elegiveis;
  const total = lista.reduce((s, k) => s + (R.peso[k] || 1), 0);
  let x = rand() * total;
  for (const k of lista) { x -= (R.peso[k] || 1); if (x <= 0) return k; }
  return lista[lista.length - 1];
}

/* Troca placeholders. ctx: { heroi:'kael', chefe:'Grosk', companheiro:'Sela', traidor:'sela', teclas:{...} } */
function resolver(texto, ctx) {
  ctx = ctx || {};
  const ch = montarChamas(ctx.heroi);
  const heroiNome = ctx.heroiNome || ({ kael: 'Kael', nyra: 'Nyra', lira: 'Lira', toran: 'Toran' })[ctx.heroi] || 'Herdeiro';
  return String(texto)
    .replace(/\{heroi\}/g, heroiNome)
    .replace(/\{chama\}/g, CHAMAS[ch.j1].nome)
    .replace(/\{chamaG1\}/g, CHAMAS[ch.g1].nome)
    .replace(/\{chamaG2\}/g, CHAMAS[ch.g2].nome)
    .replace(/\{chamaG3\}/g, CHAMAS[ch.g3].nome)
    .replace(/\{chefe\}/g, ctx.chefe || '')
    .replace(/\{companheiro\}/g, ctx.companheiro || '')
    .replace(/\{traidor\}/g, ctx.traidor ? (COMPANHEIROS[ctx.traidor] || {}).nome || ctx.traidor : '')
    .replace(/\{tecla\.(\w+)\}/g, (m, k) => (ctx.teclas && ctx.teclas[k]) || k.toUpperCase());
}

/* Pistas que um companheiro fala numa sala calma: o traidor usa pistaTraidor,
   os inocentes às vezes (40%) usam pistaFalsa, para a pista verbal não ser óbvia. */
function falaDeAcampamento(id, traidorId, indice, rand) {
  rand = rand || Math.random;
  const c = COMPANHEIROS[id]; if (!c) return null;
  if (id === traidorId && c.pistaTraidor && indice < c.pistaTraidor.length) return c.pistaTraidor[indice];
  if (id !== traidorId && c.pistaFalsa && indice === 0 && rand() < 0.4) return c.pistaFalsa[0];
  return c.conversas[indice % c.conversas.length];
}

const STORY = {
  versao: 2, titulo: 'O Selo das Quatro Chamas',
  falantes: FALANTES, chamas: CHAMAS, ordem: ORDEM, capitulos: CAPITULOS,
  prologo: PROLOGO, mapas: MAPAS, eco: ECO, sussurros: SUSSURROS,
  companheirosRegras: COMPANHEIROS_REGRAS, companheiros: COMPANHEIROS,
  rotas: ROTAS, finais: FINAIS,
  heroiChama: HEROI_CHAMA, montarChamas, sortearTraidor, resolver, falaDeAcampamento
};
if (typeof window !== 'undefined') window.STORY = STORY;
if (typeof module !== 'undefined') module.exports = STORY;
})();

