# Cripta Arcana

## Desenvolvimento

Edite os arquivos em `src/` e rode `node build.mjs` a partir desta pasta. Abra o `index.html` gerado no navegador. O build usa somente o Node.js. O jogo usa Three.js e fontes pelos mesmos endereços da versão original.

`src/ordem.json` lista a ordem de montagem do módulo JavaScript. As partes compartilham o escopo léxico do jogo para preservar o estado, os registros de biomas e a sequência de inicialização existentes. São módulos de código-fonte por responsabilidade, montados em um único módulo de execução para manter o HTML distribuível. O ciclo inicia em `src/core/loop.js`.

## Onde editar

| Pasta | Responsabilidade |
|---|---|
| `src/combate/` | Ataques, dano, defesa, projéteis e efeitos |
| `src/personagens/` | Catálogo, modelos, jogadores e companheiros |
| `src/inimigos/` | Modelos, atributos, comportamento e chefes |
| `src/itens/` | Runas, armas, poderes, loja e recompensas |
| `src/mapas/` | Mundo, campanha, salas, portais, eventos e arquivos individuais de biomas |
| `src/interface/` | Menus, entradas, HUD, diálogos e CSS |
| `src/config/` | Dificuldade e persistência local |
| `src/historia/` | Roteiro, prólogo, escolhas e finais |
| `src/core/` | Motor, estado compartilhado, partida e ciclo principal |
| `assets/` | Pastas para modelos low poly (GLB/glTF), texturas e sons. A inclusão no jogo depende de como o recurso for usado. |

## Regras de manutenção

- Edite as fontes e regenere o HTML. Trate `backup/cripta-arcana-original.html` como cópia histórica.
- Coloque símbolos novos no sistema que os usa e preserve a ordem de inicialização no manifesto. Em especial, registre biomas antes da montagem da campanha.
- Preserve a chave e o formato do salvamento local. Se mudar o formato, preveja migração.
- Use nomes de arquivo simples e registre a origem e a licença dos novos recursos. Preserve proporções e referências visuais ao substituir um recurso.
- Após uma mudança, gere o HTML e verifique a abertura, o começo da partida e o fluxo afetado no navegador. Ao atualizar um jogo distribuído como arquivo, substituir o HTML no caminho antigo ajuda a manter o mesmo endereço do salvamento no navegador.

## Aventureiro e arma equipada

Todos os jogadores usam a base `ADVENTURER` e o modelo `buildAdventurer`. O lobby registra dispositivos de entrada. O identificador histórico em `pl.char` serve às falas e à campanha. Para implementar combate, consulte `equippedType(pl)`.

Em `src/itens/arsenal.js`, `ARSENAL` define cada tipo compartilhado. A espada de viagem especifica modelo KayKit, ícone, categoria, alcance, arco, dano, intervalo entre ataques, função de ataque e habilidades padrão. O campo `profile` liga o tipo às árvores de aprimoramento, poderes e sinergias existentes. `tryCast` usa o item equipado para despachar o ataque.

`createWeapon` cria uma instância por jogador em `pl.weapon`, com campos próprios para raridade, modificadores, efeitos e origem. Para ampliar o registro, acrescente a definição e valide ataque, poderes, renderização e aprimoramento. A primeira etapa disponibiliza somente a espada e usa as recompensas e a forja já existentes.

## Masmorra procedural

A primeira região procedural é a Prisão de Pedra Negra. O prólogo conserva o Pátio de Treino e o Salão do Véu. A campanha escolhe uma seed de 32 bits antes de construir o mapa e reutiliza a seed ao restaurar o ponto de retomada.

Edite os parâmetros em `src/config/masmorra.js`. A prisão reúne seis setores narrativos, três a cinco fileiras de três módulos e uma a três reservas laterais. A árvore de corredores ganha uma a três ligações extras, além do circuito do pátio. O gerador mantém livres os eixos das portas e coloca obstáculos fora desses eixos. O terreno pode formar um salão, uma cruz, um L ou uma arena com cantos cortados.

Em `src/mapas/geracao.js`, a seed controla topologia, formatos, patrulhas, ondas e reservas. A máscara de piso orienta colisão, construção e desenho do minimapa. Ao criar outro formato, preserve as entradas cardeais e a continuidade horizontal de cada linha de piso. A prisão termina em uma passagem ao norte do Carcereiro.

Em `src/mapas/salas-e-portais.js`, a primeira visita ativa as patrulhas. A exploração permite recuar durante o combate. Emboscadas e arenas usam as grades e ondas existentes. Somente inimigos do encontro atual contam para a abertura das grades. A chave do chefe aparece na conclusão de uma sala de combate. Reservas opcionais abrem com um ferrolho no corredor. A descoberta usa `seen` e `visited`, enquanto `state` registra a atividade e conclusão do encontro. A biblioteca KayKit instancia a geometria e o material de cada modelo no primeiro acesso.

A geração verifica por busca em largura se o piso conecta a entrada, as salas e a saída. Se uma futura alteração produzir uma planta inválida, o jogo tenta novamente de forma determinística e tem a prisão narrativa como reserva.

Após o build, rode `node tests/masmorra.cjs`. O teste usa Chrome headless e valida repetibilidade e sobreposição em 1.024 seeds. Em outras 32 execuções, verifica a grade com o raio do jogador, a coleta da chave, as passagens secretas, a reabertura das arenas com uma patrulha ainda viva e a saída após a morte do chefe. Use CHROME_BIN para informar outro executável Chromium e THREE_MODULE para fornecer uma cópia local do módulo Three.js 0.169.0.
