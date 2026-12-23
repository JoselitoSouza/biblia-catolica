// Guia da Missa: as partes da celebração, a postura da assembleia e as respostas do povo.
// Falas: P = sacerdote (ou diácono), L = leitor, T = todos. Respostas segundo o Missal Romano em uso no Brasil;
// alguns diálogos têm outras fórmulas à escolha do sacerdote.
window.MISSA = [
  { parte: 'Ritos iniciais', desc: 'A comunidade se reúne, reconhece a presença do Senhor e se prepara para ouvir a Palavra e celebrar a Eucaristia.', passos: [
    { id: 'entrada', nome: 'Canto de entrada', postura: 'pe', desc: 'Enquanto o sacerdote e os ministros entram em procissão, todos cantam. O canto une a assembleia e introduz o mistério do dia. O sacerdote beija o altar, sinal de Cristo.', falas: [] },
    { id: 'saudacao', nome: 'Sinal da cruz e saudação', postura: 'pe', desc: 'Começamos em nome da Santíssima Trindade. A saudação lembra que o Senhor está no meio da comunidade reunida.', falas: [
      ['P', 'Em nome do Pai e do Filho e do Espírito Santo.'], ['T', 'Amém.'],
      ['P', 'A graça de nosso Senhor Jesus Cristo, o amor do Pai e a comunhão do Espírito Santo estejam convosco.'], ['T', 'Bendito seja Deus, que nos reuniu no amor de Cristo.'],
      ['P', 'Ou: O Senhor esteja convosco.'], ['T', 'Ele está no meio de nós.'],
    ] },
    { id: 'ato-penitencial', nome: 'Ato penitencial', postura: 'pe', desc: 'Antes de celebrar, reconhecemos que somos pecadores e pedimos a misericórdia de Deus. Há várias fórmulas; a mais comum é o “Confesso”.', falas: [
      ['P', 'Irmãos e irmãs, reconheçamos as nossas culpas para celebrarmos dignamente os santos mistérios.'],
      ['T', 'Confesso a Deus todo-poderoso e a vós, irmãos e irmãs, que pequei muitas vezes por pensamentos e palavras, atos e omissões, por minha culpa, minha tão grande culpa. E peço à Virgem Maria, aos anjos e santos e a vós, irmãos e irmãs, que rogueis por mim a Deus, nosso Senhor.'],
      ['P', 'Deus todo-poderoso tenha compaixão de nós, perdoe os nossos pecados e nos conduza à vida eterna.'], ['T', 'Amém.'],
    ] },
    { id: 'kyrie', nome: 'Senhor, tende piedade', postura: 'pe', desc: 'Aclamamos o Senhor e imploramos a sua misericórdia. Pode ser cantado ou rezado, e às vezes já faz parte do ato penitencial.', falas: [
      ['P', 'Senhor, tende piedade de nós.'], ['T', 'Senhor, tende piedade de nós.'],
      ['P', 'Cristo, tende piedade de nós.'], ['T', 'Cristo, tende piedade de nós.'],
      ['P', 'Senhor, tende piedade de nós.'], ['T', 'Senhor, tende piedade de nós.'],
    ] },
    { id: 'gloria', nome: 'Glória', postura: 'pe', desc: 'Hino antiquíssimo de louvor à Santíssima Trindade. É cantado ou rezado aos domingos (exceto no Advento e na Quaresma), nas solenidades e nas festas.', falas: [
      ['T', 'Glória a Deus nas alturas, e paz na terra aos homens por ele amados. Senhor Deus, rei dos céus, Deus Pai todo-poderoso: nós vos louvamos, nós vos bendizemos, nós vos adoramos, nós vos glorificamos, nós vos damos graças por vossa imensa glória. Senhor Jesus Cristo, Filho Unigênito, Senhor Deus, Cordeiro de Deus, Filho de Deus Pai. Vós que tirais o pecado do mundo, tende piedade de nós. Vós que tirais o pecado do mundo, acolhei a nossa súplica. Vós que estais à direita do Pai, tende piedade de nós. Só vós sois o Santo, só vós, o Senhor, só vós, o Altíssimo, Jesus Cristo, com o Espírito Santo, na glória de Deus Pai. Amém.'],
    ] },
    { id: 'coleta', nome: 'Oração do dia (Coleta)', postura: 'pe', desc: 'Depois de um momento de silêncio, o sacerdote “recolhe” as intenções de todos numa oração própria do dia.', falas: [
      ['P', 'Oremos. (silêncio) … Por nosso Senhor Jesus Cristo, vosso Filho, na unidade do Espírito Santo.'], ['T', 'Amém.'],
    ] },
  ] },
  { parte: 'Liturgia da Palavra', desc: 'Deus fala ao seu povo. Ouvimos as Escrituras, respondemos com o salmo, professamos a fé e rezamos por todos.', passos: [
    { id: 'primeira-leitura', nome: 'Primeira leitura', postura: 'sentado', desc: 'Normalmente do Antigo Testamento (no Tempo Pascal, dos Atos dos Apóstolos). Mostra como Deus prepara e anuncia a salvação.', falas: [
      ['L', 'Palavra do Senhor.'], ['T', 'Graças a Deus.'],
    ] },
    { id: 'salmo', nome: 'Salmo responsorial', postura: 'sentado', desc: 'Respondemos à Palavra com um salmo. O salmista canta as estrofes e a assembleia repete o refrão.', falas: [
      ['L', 'Estrofes do salmo.'], ['T', 'Refrão, repetido após cada estrofe.'],
    ] },
    { id: 'segunda-leitura', nome: 'Segunda leitura', postura: 'sentado', desc: 'Aos domingos e solenidades, um trecho das cartas dos apóstolos ou do Apocalipse.', falas: [
      ['L', 'Palavra do Senhor.'], ['T', 'Graças a Deus.'],
    ] },
    { id: 'aclamacao', nome: 'Aclamação ao Evangelho', postura: 'pe', desc: 'Ficamos de pé para acolher Cristo, que vai falar no Evangelho. Canta-se o Aleluia; na Quaresma, outra aclamação, sem Aleluia.', falas: [
      ['T', 'Aleluia, aleluia, aleluia!'],
    ] },
    { id: 'evangelho', nome: 'Evangelho', postura: 'pe', desc: 'O ponto alto da Liturgia da Palavra: o próprio Cristo nos fala. Ao anúncio, fazemos o sinal da cruz na fronte, na boca e no peito, pedindo que a Palavra esteja na mente, nos lábios e no coração.', falas: [
      ['P', 'O Senhor esteja convosco.'], ['T', 'Ele está no meio de nós.'],
      ['P', 'Proclamação do Evangelho de Jesus Cristo segundo N.'], ['T', 'Glória a vós, Senhor.'],
      ['P', 'Palavra da Salvação.'], ['T', 'Glória a vós, Senhor.'],
    ] },
    { id: 'homilia', nome: 'Homilia', postura: 'sentado', desc: 'O sacerdote ou o diácono explica as leituras e ajuda a aplicá-las à vida. Segue um breve silêncio.', falas: [] },
    { id: 'credo', nome: 'Profissão de fé (Credo)', postura: 'pe', desc: 'Respondemos à Palavra professando a fé, aos domingos e solenidades. Pode-se usar o Símbolo Niceno-Constantinopolitano ou o Símbolo dos Apóstolos. Nas palavras “e se encarnou…”, todos se inclinam.', falas: [
      ['T', 'Creio em um só Deus, Pai todo-poderoso, criador do céu e da terra, de todas as coisas visíveis e invisíveis. Creio em um só Senhor, Jesus Cristo, Filho Unigênito de Deus, nascido do Pai antes de todos os séculos: Deus de Deus, luz da luz, Deus verdadeiro de Deus verdadeiro; gerado, não criado, consubstancial ao Pai. Por ele todas as coisas foram feitas. E por nós, homens, e para nossa salvação, desceu dos céus: e se encarnou pelo Espírito Santo, no seio da Virgem Maria, e se fez homem. Também por nós foi crucificado sob Pôncio Pilatos; padeceu e foi sepultado. Ressuscitou ao terceiro dia, conforme as Escrituras, e subiu aos céus, onde está sentado à direita do Pai. E de novo há de vir, em sua glória, para julgar os vivos e os mortos; e o seu reino não terá fim. Creio no Espírito Santo, Senhor que dá a vida, e procede do Pai e do Filho; e com o Pai e o Filho é adorado e glorificado: ele que falou pelos profetas. Creio na Igreja, una, santa, católica e apostólica. Professo um só batismo para remissão dos pecados. E espero a ressurreição dos mortos e a vida do mundo que há de vir. Amém.'],
    ] },
    { id: 'preces', nome: 'Oração dos fiéis (Preces)', postura: 'pe', desc: 'Exercendo o sacerdócio do Batismo, a assembleia reza pela Igreja, pelos governantes, pelos que sofrem e pela comunidade local.', falas: [
      ['L', 'Rezemos ao Senhor.'], ['T', 'Senhor, escutai a nossa prece. (ou outra resposta indicada)'],
      ['P', 'Oração final das preces… Por Cristo, nosso Senhor.'], ['T', 'Amém.'],
    ] },
  ] },
  { parte: 'Liturgia Eucarística', desc: 'O sacrifício de Cristo torna-se presente: o pão e o vinho tornam-se o seu Corpo e Sangue, e recebemos o Senhor na comunhão.', passos: [
    { id: 'ofertorio', nome: 'Preparação das oferendas', postura: 'sentado', desc: 'O pão e o vinho são levados ao altar, com as ofertas da comunidade. Se o sacerdote reza em voz alta, o povo responde.', falas: [
      ['P', 'Bendito sejais, Senhor, Deus do universo, pelo pão que recebemos de vossa bondade…'], ['T', 'Bendito seja Deus para sempre!'],
      ['P', '… pelo vinho que recebemos de vossa bondade…'], ['T', 'Bendito seja Deus para sempre!'],
    ] },
    { id: 'orai-irmaos', nome: 'Orai, irmãos e irmãs', postura: 'pe', desc: 'O sacerdote convida todos a se unirem ao sacrifício. A partir daqui, ficamos de pé.', falas: [
      ['P', 'Orai, irmãos e irmãs, para que o meu e o vosso sacrifício seja aceito por Deus Pai todo-poderoso.'],
      ['T', 'Receba o Senhor por tuas mãos este sacrifício, para glória do seu nome, para nosso bem e de toda a sua santa Igreja.'],
      ['P', 'Oração sobre as oferendas… Por Cristo, nosso Senhor.'], ['T', 'Amém.'],
    ] },
    { id: 'prefacio', nome: 'Prefácio', postura: 'pe', desc: 'Começa a Oração Eucarística, o centro de toda a celebração, com um diálogo de ação de graças.', falas: [
      ['P', 'O Senhor esteja convosco.'], ['T', 'Ele está no meio de nós.'],
      ['P', 'Corações ao alto.'], ['T', 'O nosso coração está em Deus.'],
      ['P', 'Demos graças ao Senhor, nosso Deus.'], ['T', 'É nosso dever e nossa salvação.'],
    ] },
    { id: 'santo', nome: 'Santo', postura: 'pe', desc: 'Unimo-nos aos anjos e santos no louvor a Deus.', falas: [
      ['T', 'Santo, Santo, Santo, Senhor, Deus do universo! O céu e a terra proclamam a vossa glória. Hosana nas alturas! Bendito o que vem em nome do Senhor! Hosana nas alturas!'],
    ] },
    { id: 'consagracao', nome: 'Consagração', postura: 'joelhos', desc: 'O sacerdote invoca o Espírito Santo e repete as palavras de Jesus na Última Ceia. O pão e o vinho tornam-se o Corpo e o Sangue de Cristo. Ao serem mostrados, adoramos o Senhor em silêncio. Quem não pode ajoelhar-se faz uma inclinação profunda.', falas: [
      ['P', 'Mistério da fé!'],
      ['T', 'Anunciamos, Senhor, a vossa morte e proclamamos a vossa ressurreição. Vinde, Senhor Jesus!'],
    ] },
    { id: 'doxologia', nome: 'Doxologia final', postura: 'pe', desc: 'A Oração Eucarística termina com o louvor à Trindade. O “Amém” da assembleia, o grande Amém, confirma toda a oração.', falas: [
      ['P', 'Por Cristo, com Cristo, em Cristo, a vós, Deus Pai todo-poderoso, na unidade do Espírito Santo, toda honra e toda glória, agora e para sempre.'], ['T', 'Amém.'],
    ] },
    { id: 'pai-nosso', nome: 'Pai-Nosso', postura: 'pe', desc: 'Rezamos a oração que o Senhor nos ensinou, pedindo o pão de cada dia e o perdão.', falas: [
      ['P', 'Obedientes à palavra do Salvador e formados por seu divino ensinamento, ousamos dizer:'],
      ['T', 'Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino, seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal.'],
      ['P', 'Livrai-nos de todos os males, ó Pai… enquanto aguardamos a feliz esperança e a vinda do nosso Salvador, Jesus Cristo.'], ['T', 'Vosso é o reino, o poder e a glória para sempre!'],
    ] },
    { id: 'paz', nome: 'Rito da paz', postura: 'pe', desc: 'Pedimos a paz e a unidade da Igreja e, se for oportuno, trocamos um gesto de paz com quem está próximo.', falas: [
      ['P', 'A paz do Senhor esteja sempre convosco.'], ['T', 'O amor de Cristo nos uniu.'],
    ] },
    { id: 'cordeiro', nome: 'Cordeiro de Deus', postura: 'pe', desc: 'Enquanto o sacerdote parte o pão consagrado, como Jesus na Ceia, todos cantam ou rezam.', falas: [
      ['T', 'Cordeiro de Deus, que tirais o pecado do mundo, tende piedade de nós. Cordeiro de Deus, que tirais o pecado do mundo, tende piedade de nós. Cordeiro de Deus, que tirais o pecado do mundo, dai-nos a paz.'],
    ] },
    { id: 'comunhao', nome: 'Comunhão', postura: 'pe', desc: 'Para comungar, é preciso estar em estado de graça e ter guardado o jejum de uma hora. Quem não pode comungar pode fazer a comunhão espiritual. Ao receber, responde-se “Amém”; depois, reza-se em silêncio, sentado ou de joelhos.', falas: [
      ['P', 'Felizes os convidados para a Ceia do Senhor. Eis o Cordeiro de Deus, que tira o pecado do mundo.'],
      ['T', 'Senhor, eu não sou digno de que entreis em minha morada, mas dizei uma palavra e serei salvo.'],
      ['P', 'O Corpo de Cristo.'], ['T', 'Amém.'],
    ] },
    { id: 'pos-comunhao', nome: 'Oração depois da comunhão', postura: 'pe', desc: 'Após um tempo de silêncio ou um canto de louvor, o sacerdote reza pedindo os frutos da comunhão.', falas: [
      ['P', 'Oremos… Por Cristo, nosso Senhor.'], ['T', 'Amém.'],
    ] },
  ] },
  { parte: 'Ritos finais', desc: 'Recebemos a bênção e somos enviados para viver no dia a dia o que celebramos.', passos: [
    { id: 'avisos', nome: 'Avisos', postura: 'sentado', desc: 'Se houver, são dados os avisos da comunidade.', falas: [] },
    { id: 'bencao', nome: 'Bênção final', postura: 'pe', desc: 'O sacerdote abençoa o povo. Em algumas celebrações, a bênção é mais solene, com várias invocações, e todos respondem “Amém” a cada uma.', falas: [
      ['P', 'O Senhor esteja convosco.'], ['T', 'Ele está no meio de nós.'],
      ['P', 'Abençoe-vos Deus todo-poderoso, Pai e Filho e Espírito Santo.'], ['T', 'Amém.'],
    ] },
    { id: 'despedida', nome: 'Despedida', postura: 'pe', desc: 'Somos enviados em missão. Costuma-se terminar com um canto, muitas vezes a Nossa Senhora.', falas: [
      ['P', 'Ide em paz, e o Senhor vos acompanhe.'], ['T', 'Graças a Deus.'],
    ] },
  ] },
];
