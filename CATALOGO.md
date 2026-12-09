# Catálogo 3D de Cripta Arcana

Os pacotes estão ao lado de `assets/`, nas três pastas abaixo. Os caminhos são relativos à raiz do projeto. O asterisco agrupa variantes do mesmo modelo.

| Pacote | Diretório |
|---|---|
| Masmorra | `DUNGEONS/KayKit_Dungeon_Pack_1.1_FREE/KayKit_Dungeon_Pack_1.1_FREE/` |
| Esqueletos | `MODELOS MOB/KayKit_Skeletons_1.1_FREE/KayKit_Skeletons_1.1_FREE/` |
| Bestiário | `MODELOS MOB/Bestiary - Dungeon Monsters Kit[Standard]/` |
| Arsenal | `WEAPONS/KayKit_FantasyWeaponsBits_1.0_FREE/KayKit_FantasyWeaponsBits_1.0_FREE/` |

## Inventário por categoria

| Categoria | Modelos agrupados | Localização e formatos |
|---|---|---|
| Cenários | `floor_tile*`, `floor_dirt*`, `floor_wood*`, `floor_foundation*`, `wall*`, `stairs*`, `barrier*`, `column`, `pillar*`, `ceiling_tile`. Incluem esquinas, passagens, grades e pisos com espinhos. | Masmorra → `Assets/{gltf,fbx,fbx(unity),obj}/` |
| Decoração | Luz e heráldica (`torch*`, `candle*`, `banner*`, `sword_shield*`), mobília (`table*`, `bed*`, `chair`, `stool`, `shelf*`, `shelves`), depósitos e tesouro (`barrel*`, `box*`, `crates_stacked`, `keg*`, `trunk*`, `chest*`, `coin*`, `key*`), utensílios e entulho (`bottle*`, `plate*`, `rubble*`). | Masmorra → mesmos quatro diretórios |
| Personagens | Quatro humanoides esqueléticos com perfis de mago, lacaio, ladino e guerreiro. Também servem como inimigos. Não identifiquei modelos dos quatro heróis jogáveis nesses pacotes. | Esqueletos → `characters/gltf/*.glb` e `characters/fbx/*.fbx` |
| Inimigos | `Skeleton_Mage`, `Skeleton_Minion`, `Skeleton_Rogue`, `Skeleton_Warrior` (acima). O Bestiário acrescenta `Imp` e `Puglin`. | Bestiário → `Exports/GLB (Godot-Unreal)/` e `Exports/FBX (Unity)/` |
| Armas | `sword*`, `dagger*`, `axe*`, `hammer*`, `spear_A`, `halberd`, `fistweapon*`, `bow*`, `arrow*`, `staff*`, `wand_A`, `shield*`. Inclui arcos com corda e armas de punho empilhadas. | Arsenal → `Assets/{gltf,fbx,fbx(unity),obj}/` |
| Armas dos esqueletos | Prefixo `Skeleton_` com `Arrow*`, `Axe`, `Blade`, `Crossbow`, `Quiver`, `Shield*` e `Staff`. | Esqueletos → `assets/{gltf,fbx,fbx(unity),obj}/` |

## Texturas e animações

| Pacote | Texturas | Animações verificadas |
|---|---|---|
| Masmorra e Arsenal | `dungeon_texture.png` e `weapons_bits_texture.png`, respectivamente | Nenhum clipe nos glTF inspecionados. |
| Esqueletos | `skeleton_texture.png` | Clipes separados em `Animations/gltf/Rig_Medium/`, também disponíveis em FBX na pasta paralela. `Rig_Medium_General.glb` contém 15 entradas, incluindo repouso, impacto, morte, surgimento e interação. `Rig_Medium_MovementBasic.glb` contém 11, incluindo caminhada, corrida e salto. Ambos incluem T-Pose. |
| Bestiário | Em `Textures/`, cada criatura tem três variantes BaseColor, Emissive, Normal, Normal_Unreal e ORM (oclusão, rugosidade e metalicidade). | Os dois GLB não contêm clipes de animação. |

## Compatibilidade com Three.js

Para cenário e arsenal, a primeira escolha é glTF. Para criaturas, GLB. Ambos usam `GLTFLoader`. Preserve os caminhos relativos dos arquivos referenciados pelo glTF. Os clipes dos esqueletos podem ser aplicados com `AnimationMixer` após conferir a correspondência dos ossos. FBX tem suporte via `FBXLoader`. OBJ é uma opção para malhas estáticas com `OBJLoader` e, quando houver material MTL, `MTLLoader`. A compatibilidade indicada é de formato, sem teste de importação.

## Sala medieval sugerida

Monte a sala com peças do pacote Masmorra para aproveitar a mesma textura e encaixes. Use `floor_tile_large` no centro, `wall` nas laterais, `wall_corner` nos cantos e `wall_doorway` na entrada. Duas `torch_mounted` podem destacar a passagem. No fundo, enquadre um `chest` entre dois `pillar`. Para quebrar a repetição, troque uma parede por `wall_cracked` e coloque `rubble_half` e `barrel_small_stack` junto dela. Deixe o centro livre para combate e a linha de visão da câmera.
