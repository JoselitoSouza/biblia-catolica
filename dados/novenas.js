/* Novenas com acompanhamento.
   Cada novena: id, nome, desc, quando (época em que costuma ser rezada), dias (nove), e opcionalmente:
     oracoes: ids de orações de dados/oracoes.js rezadas todos os dias;
     oracao:  texto próprio da novena, rezado todos os dias (mesmo formato de dados/oracoes.js);
     rubrica: instrução mostrada todos os dias, depois da meditação.
   Cada dia: tema, ref (citação), destino (LIVRO/capítulo/versículo aberto pelo link) e meditacao.
   As meditações são textos breves escritos para este aplicativo; não são os textos de um livro de novenas. */
window.NOVENAS = [
  {
    id: 'natal',
    nome: 'Novena de Natal',
    desc: 'Nove dias de preparação para o nascimento de Jesus, acompanhando a espera de Maria e José.',
    quando: 'De 16 a 24 de dezembro',
    oracao: `
Senhor Jesus, que por amor vos fizestes pequeno e viestes morar entre nós, preparai o meu coração para vos receber. Tirai dele o que vos entristece e enchei-o da vossa paz.

Vinde, Senhor Jesus! Vinde à minha casa, à minha família e ao mundo inteiro. Amém.`,
    oracoes: ['pai-nosso', 'ave-maria', 'gloria-ao-pai'],
    dias: [
      { tema: 'A luz prometida', ref: 'Is 9,2-7', destino: 'ISA/9/2',
        meditacao: 'Deus não esqueceu o seu povo na escuridão: prometeu uma luz e um menino que traria a paz. O Natal começa com esta certeza de que Deus cumpre o que promete. Entregue a ele hoje as trevas que você carrega.' },
      { tema: 'O sinal do Emanuel', ref: 'Is 7,10-14', destino: 'ISA/7/10',
        meditacao: 'O sinal que Deus dá não é força nem riqueza, mas uma criança: Emanuel, Deus conosco. Ele não nos salva de longe; vem para perto. Peça a graça de perceber a presença dele no seu dia.' },
      { tema: 'O sim de Maria', ref: 'Lc 1,26-38', destino: 'LUK/1/26',
        meditacao: 'Maria não entendia tudo, mas confiou: “Faça-se em mim segundo a tua palavra.” O Natal se tornou possível por causa desse sim. Pergunte-se a que Deus está pedindo o seu sim hoje.' },
      { tema: 'A confiança de José', ref: 'Mt 1,18-24', destino: 'MAT/1/18',
        meditacao: 'José teve medo e dúvidas, mas ouviu a voz de Deus e acolheu Maria e o Menino. Sem dizer uma palavra, fez o que lhe foi pedido. Peça a ele a coragem de obedecer mesmo sem ver o caminho inteiro.' },
      { tema: 'A visita a Isabel', ref: 'Lc 1,39-45', destino: 'LUK/1/39',
        meditacao: 'Quem carrega Jesus não fica parado: Maria sai às pressas para servir. Onde ela chega, chega também a alegria. Pense em alguém que precisa da sua visita ou da sua ajuda nestes dias.' },
      { tema: 'O canto de Maria', ref: 'Lc 1,46-55', destino: 'LUK/1/46',
        meditacao: 'Maria louva o Deus que olha para os pequenos e sacia os famintos. A gratidão prepara o coração melhor do que qualquer enfeite. Agradeça hoje, pelo nome, três graças que você recebeu neste ano.' },
      { tema: 'O sol que nasce do alto', ref: 'Lc 1,67-79', destino: 'LUK/1/67',
        meditacao: 'Zacarias anuncia que Deus vem nos visitar para guiar nossos passos no caminho da paz. O Natal é essa visita. Peça a paz para a sua casa e para os lugares onde há guerra e divisão.' },
      { tema: 'Não havia lugar', ref: 'Lc 2,1-7', destino: 'LUK/2/1',
        meditacao: 'O Filho de Deus nasce numa manjedoura porque não havia lugar para ele. Ainda hoje ele bate à porta. Veja o que ocupa espaço demais na sua vida e abra lugar para Jesus.' },
      { tema: 'Glória a Deus nas alturas', ref: 'Lc 2,8-20', destino: 'LUK/2/8',
        meditacao: 'Os primeiros a receber a notícia são pastores pobres, e eles vão depressa ver o Menino. Chegou a noite santa: vá também você ao presépio, adore em silêncio e leve a outros a alegria que encontrou.' },
    ],
  },

  {
    id: 'espirito-santo',
    nome: 'Novena ao Espírito Santo',
    desc: 'A novena mais antiga da Igreja: os apóstolos, com Maria, em oração à espera de Pentecostes. Pede os sete dons do Espírito Santo.',
    quando: 'Da sexta-feira depois da Ascensão até a véspera de Pentecostes, ou em qualquer época',
    oracoes: ['vinde-espirito-santo', 'pai-nosso', 'ave-maria', 'gloria-ao-pai'],
    dias: [
      { tema: 'A promessa do Pai', ref: 'At 1,4-8', destino: 'ACT/1/4',
        meditacao: 'Jesus pede aos discípulos que esperem: receberão uma força que vem do alto. Esta novena é tempo de espera confiante. Peça ao Pai, em nome de Jesus, o dom do Espírito Santo.' },
      { tema: 'O dom da sabedoria', ref: 'Tg 1,5', destino: 'JAS/1/5',
        meditacao: 'A sabedoria nos faz saborear as coisas de Deus e enxergar a vida com os olhos dele. Peça a graça de dar a cada coisa o valor que ela realmente tem.' },
      { tema: 'O dom do entendimento', ref: 'Lc 24,44-49', destino: 'LUK/24/44',
        meditacao: 'Jesus abriu a inteligência dos discípulos para compreenderem as Escrituras. O entendimento nos ajuda a penetrar o sentido da fé. Peça luz para compreender a Palavra que você lê e escuta.' },
      { tema: 'O dom do conselho', ref: 'Jo 14,25-27', destino: 'JHN/14/25',
        meditacao: 'O Espírito recorda o que Jesus ensinou e mostra o caminho nas horas de decisão. Apresente a ele uma escolha que você precisa fazer e peça para decidir conforme a vontade de Deus.' },
      { tema: 'O dom da fortaleza', ref: 'At 4,29-31', destino: 'ACT/4/29',
        meditacao: 'Os apóstolos, antes medrosos, passaram a anunciar a Palavra com coragem. A fortaleza sustenta nas provações e nas tentações. Peça firmeza para a luta que você enfrenta agora.' },
      { tema: 'O dom da ciência', ref: 'Rm 1,20', destino: 'ROM/1/20',
        meditacao: 'A ciência nos faz reconhecer Deus nas coisas criadas e usar bem tudo o que ele nos confia. Peça um olhar que veja o Criador na criação e não se apegue ao que passa.' },
      { tema: 'O dom da piedade', ref: 'Rm 8,14-16', destino: 'ROM/8/14',
        meditacao: 'O Espírito nos faz clamar “Abbá, Pai” e tratar os outros como irmãos. A piedade é ternura de filho. Peça um coração confiante diante de Deus e bondoso com quem convive com você.' },
      { tema: 'O dom do temor de Deus', ref: 'Is 11,1-3', destino: 'ISA/11/1',
        meditacao: 'Temor de Deus não é medo: é o respeito de quem ama e não quer ofender a quem ama. Peça a graça de fugir do pecado por amor e de viver na presença de Deus.' },
      { tema: 'Os frutos do Espírito', ref: 'Gl 5,22-25', destino: 'GAL/5/22',
        meditacao: 'Onde o Espírito age, nascem amor, alegria, paz, paciência e bondade. Na véspera de Pentecostes, reúna-se em espírito com Maria e os apóstolos e peça: vinde, Espírito Santo, renovai a face da terra.' },
    ],
  },

  {
    id: 'aparecida',
    nome: 'Novena a Nossa Senhora Aparecida',
    desc: 'Nove dias com a Padroeira do Brasil, cuja imagem foi encontrada por pescadores no rio Paraíba do Sul, em 1717.',
    quando: 'De 3 a 11 de outubro, ou em qualquer época',
    oracoes: ['consagracao-aparecida', 'ave-maria'],
    dias: [
      { tema: 'Maria, a serva do Senhor', ref: 'Lc 1,26-38', destino: 'LUK/1/26',
        meditacao: 'Maria acolheu a Palavra com fé e se pôs inteira à disposição de Deus. Peça a ela que ensine você a dizer sim nas pequenas coisas de cada dia.' },
      { tema: 'Maria que visita', ref: 'Lc 1,39-45', destino: 'LUK/1/39',
        meditacao: 'Como visitou Isabel, Maria visita o seu povo e leva Jesus. Em Aparecida, veio ao encontro de pescadores cansados de uma pesca sem resultado. Apresente a ela o seu cansaço.' },
      { tema: 'Maria, mãe dos pequenos', ref: 'Lc 1,46-55', destino: 'LUK/1/46',
        meditacao: 'Deus “olhou para a humildade de sua serva” e exalta os humildes. A imagem pequena e escura, achada por gente simples, lembra que ninguém é esquecido por Deus. Reze pelos mais pobres.' },
      { tema: 'Maria que guarda no coração', ref: 'Lc 2,15-19', destino: 'LUK/2/15',
        meditacao: 'Maria guardava todos os acontecimentos e os meditava no coração. Peça a graça do silêncio interior, para reconhecer a ação de Deus na sua história.' },
      { tema: 'Maria que intercede', ref: 'Jo 2,1-11', destino: 'JHN/2/1',
        meditacao: 'Em Caná, Maria percebe o que falta e leva a necessidade a Jesus. Depois diz: “Fazei tudo o que ele vos disser.” Confie a ela a sua intenção e disponha-se a fazer o que Jesus pedir.' },
      { tema: 'Maria na dor', ref: 'Lc 2,33-35', destino: 'LUK/2/33',
        meditacao: 'Simeão anuncia que uma espada atravessará a alma de Maria. Ela conhece o sofrimento e não abandona quem sofre. Reze pelos doentes e pelos que choram.' },
      { tema: 'Maria, nossa Mãe', ref: 'Jo 19,25-27', destino: 'JHN/19/25',
        meditacao: 'Na cruz, Jesus nos deu sua Mãe: “Eis aí a tua mãe.” Como o discípulo, receba Maria em sua casa e consagre a ela a sua família.' },
      { tema: 'Maria em oração com a Igreja', ref: 'At 1,12-14', destino: 'ACT/1/12',
        meditacao: 'Maria persevera em oração com os apóstolos. Ela reúne os filhos e os mantém unidos. Reze pela sua comunidade, pela paróquia e pelo Papa.' },
      { tema: 'Maria, Rainha e Padroeira do Brasil', ref: 'Ap 12,1', destino: 'REV/12/1',
        meditacao: 'A mulher vestida de sol é sinal de esperança para o povo de Deus. Peça a Nossa Senhora Aparecida que abençoe o Brasil, livre-o de todo mal e conduza seu povo a Jesus.' },
    ],
  },

  {
    id: 'sao-jose',
    nome: 'Novena a São José',
    desc: 'Nove dias com o esposo de Maria e pai adotivo de Jesus, padroeiro da Igreja, das famílias e dos trabalhadores.',
    quando: 'De 10 a 18 de março, ou em qualquer época',
    oracoes: ['sao-jose', 'pai-nosso', 'ave-maria', 'gloria-ao-pai'],
    dias: [
      { tema: 'José, homem justo', ref: 'Mt 1,18-21', destino: 'MAT/1/18',
        meditacao: 'O Evangelho resume José em uma palavra: justo. Diante do que não entendia, escolheu o caminho da bondade. Peça a graça de agir com retidão e delicadeza.' },
      { tema: 'José, obediente a Deus', ref: 'Mt 1,24-25', destino: 'MAT/1/24',
        meditacao: 'Ao despertar, José fez o que o anjo lhe ordenara. Não discutiu nem adiou. Peça prontidão para cumprir a vontade de Deus assim que a conhecer.' },
      { tema: 'José em Belém', ref: 'Lc 2,1-7', destino: 'LUK/2/1',
        meditacao: 'José não tinha uma casa para oferecer ao Menino, mas ofereceu o que tinha: sua presença e seu cuidado. Entregue a ele as preocupações com a sua casa e o seu sustento.' },
      { tema: 'José, protetor da Sagrada Família', ref: 'Mt 2,13-15', destino: 'MAT/2/13',
        meditacao: 'De noite, José tomou o Menino e sua Mãe e fugiu para o Egito. Ele defende os que lhe são confiados. Coloque a sua família sob a proteção dele.' },
      { tema: 'José em Nazaré', ref: 'Mt 2,19-23', destino: 'MAT/2/19',
        meditacao: 'Na vida escondida de Nazaré, José santificou os dias comuns. Peça a graça de encontrar Deus na rotina, sem buscar ser notado.' },
      { tema: 'José, fiel à Lei do Senhor', ref: 'Lc 2,22-28', destino: 'LUK/2/22',
        meditacao: 'José e Maria levam Jesus ao Templo e cumprem o que a Lei pede. A fé de José é vivida em família. Reze pelos pais, para que transmitam a fé aos filhos.' },
      { tema: 'José que procura Jesus', ref: 'Lc 2,41-52', destino: 'LUK/2/41',
        meditacao: 'Durante três dias José procurou Jesus, aflito. Quem perdeu Jesus de vista pode aprender com ele a procurá-lo sem desanimar. Reze pelos que se afastaram da fé.' },
      { tema: 'José, o carpinteiro', ref: 'Mt 13,54-55', destino: 'MAT/13/54',
        meditacao: 'Jesus era conhecido como “o filho do carpinteiro”. Com o trabalho de suas mãos, José sustentou o Filho de Deus. Reze pelos trabalhadores e pelos que procuram emprego.' },
      { tema: 'José, servo bom e fiel', ref: 'Mt 25,19-21', destino: 'MAT/25/19',
        meditacao: 'José cumpriu sua missão até o fim e, segundo a tradição, morreu assistido por Jesus e Maria. Por isso é invocado como padroeiro da boa morte e protetor da Igreja. Confie a ele a sua vida e a sua última hora.' },
    ],
  },

  {
    id: 'sagrado-coracao',
    nome: 'Novena ao Sagrado Coração de Jesus',
    desc: 'Novena de confiança nas promessas de Jesus: “Pedi e recebereis.” Reza-se todos os dias a mesma oração, apresentando a graça desejada.',
    quando: 'Nos nove dias antes da festa do Sagrado Coração (junho), ou em qualquer época',
    oracao: `
Ó meu Jesus, que dissestes: “Em verdade vos digo: pedi e recebereis, procurai e achareis, batei e vos será aberto”, eis que eu bato, procuro e peço a graça…

> Pai-Nosso, Ave-Maria e Glória ao Pai.

Sagrado Coração de Jesus, eu confio e espero em vós.

Ó meu Jesus, que dissestes: “Em verdade vos digo: tudo o que pedirdes a meu Pai em meu nome, ele vos concederá”, eis que a vosso Pai, em vosso nome, eu peço a graça…

> Pai-Nosso, Ave-Maria e Glória ao Pai.

Sagrado Coração de Jesus, eu confio e espero em vós.

Ó meu Jesus, que dissestes: “Em verdade vos digo: o céu e a terra passarão, mas as minhas palavras não passarão”, eis que, apoiado na infalibilidade de vossas santas palavras, eu peço a graça…

> Pai-Nosso, Ave-Maria e Glória ao Pai.

Sagrado Coração de Jesus, eu confio e espero em vós.

Ó Sagrado Coração de Jesus, a quem é impossível não ter compaixão dos infelizes, tende piedade de nós, pobres pecadores, e concedei-nos a graça que vos pedimos, por intermédio do Imaculado Coração de Maria, vossa e nossa terna Mãe.

São José, pai adotivo do Sagrado Coração de Jesus, rogai por nós.

> Termina-se com a {Salve-Rainha|oracoes/salve-rainha}.`,
    dias: [
      { tema: 'Vinde a mim', ref: 'Mt 11,28-30', destino: 'MAT/11/28',
        meditacao: 'Jesus chama os cansados e sobrecarregados e se apresenta como manso e humilde de coração. Leve a ele o peso que você carrega e descanse nele.' },
      { tema: 'O coração aberto', ref: 'Jo 19,31-37', destino: 'JHN/19/31',
        meditacao: 'Do lado aberto de Jesus saíram sangue e água. O seu coração ficou aberto para que todos pudessem entrar. Contemple quanto custou o amor com que você é amado.' },
      { tema: 'Permanecei no meu amor', ref: 'Jo 15,9-13', destino: 'JHN/15/9',
        meditacao: 'Ninguém tem amor maior do que aquele que dá a vida pelos amigos. Jesus pede apenas que permaneçamos nesse amor. Peça a graça de não se afastar dele.' },
      { tema: 'O coração do Bom Pastor', ref: 'Lc 15,1-7', destino: 'LUK/15/1',
        meditacao: 'O pastor deixa as noventa e nove e vai atrás da ovelha perdida. Assim é o coração de Jesus com quem se perdeu. Reze por alguém que está longe de Deus.' },
      { tema: 'Fonte de água viva', ref: 'Jo 7,37-38', destino: 'JHN/7/37',
        meditacao: '“Se alguém tem sede, venha a mim e beba.” Só o coração de Jesus sacia a sede mais funda do nosso coração. Diga a ele do que você tem sede.' },
      { tema: 'O amor que supera todo conhecimento', ref: 'Ef 3,14-19', destino: 'EPH/3/14',
        meditacao: 'São Paulo reza para que possamos compreender a largura, o comprimento, a altura e a profundidade do amor de Cristo. Peça a graça de crer nesse amor mesmo quando não o sente.' },
      { tema: 'Deus nos amou primeiro', ref: '1Jo 4,7-10', destino: '1JN/4/7',
        meditacao: 'O amor não começou em nós: foi Deus quem nos amou e enviou o seu Filho. Quem se sabe amado aprende a amar. Peça um coração semelhante ao de Jesus.' },
      { tema: 'Nada nos separará', ref: 'Rm 8,35-39', destino: 'ROM/8/35',
        meditacao: 'Nem a tribulação, nem a angústia, nem a morte podem nos separar do amor de Cristo. Entregue ao coração dele o seu maior medo.' },
      { tema: 'Amou-os até o fim', ref: 'Jo 13,1-5', destino: 'JHN/13/1',
        meditacao: 'Jesus amou os seus até o fim e se pôs a lavar-lhes os pés. Ao terminar esta novena, agradeça o amor recebido e decida um gesto concreto de serviço a alguém.' },
    ],
  },

  {
    id: 'misericordia',
    nome: 'Novena à Divina Misericórdia',
    desc: 'Novena pedida por Jesus a Santa Faustina: a cada dia, um grupo de pessoas é levado em oração ao Coração misericordioso de Jesus.',
    quando: 'Da Sexta-feira Santa até a véspera do Domingo da Misericórdia, ou em qualquer época',
    rubrica: 'Reze o {Terço da Divina Misericórdia|oracoes/terco-misericordia} pela intenção deste dia.',
    oracao: `
Jesus misericordioso, eu vos apresento hoje as pessoas por quem pedistes que rezássemos. Acolhei-as no vosso Coração cheio de compaixão e não permitais que nenhuma se perca.

Pai eterno, olhai com misericórdia para elas, pela dolorosa Paixão de vosso Filho.

Jesus, eu confio em vós!`,
    dias: [
      { tema: 'Pela humanidade inteira, especialmente pelos pecadores', ref: 'Lc 15,11-24', destino: 'LUK/15/11',
        meditacao: 'O pai corre ao encontro do filho que volta e o abraça antes de qualquer explicação. Assim Deus espera cada pecador. Reze por todos os que precisam voltar para casa, começando por você.' },
      { tema: 'Pelos sacerdotes e religiosos', ref: 'Jo 17,17-19', destino: 'JHN/17/17',
        meditacao: 'Jesus rezou pelos que enviou ao mundo, pedindo que fossem santificados na verdade. Por meio deles a misericórdia chega até nós. Reze pelos padres e religiosos que você conhece.' },
      { tema: 'Pelas pessoas piedosas e fiéis', ref: 'Jo 15,4-5', destino: 'JHN/15/4',
        meditacao: 'O ramo só dá fruto se permanece na videira. Reze pelos que procuram viver a fé todos os dias, para que perseverem e não desanimem.' },
      { tema: 'Pelos que não creem e pelos que ainda não conhecem Jesus', ref: 'Jo 10,14-16', destino: 'JHN/10/14',
        meditacao: 'Jesus diz que tem outras ovelhas e que também elas ouvirão a sua voz. Reze pelos que não conhecem a Deus, para que encontrem quem lhes mostre o seu amor.' },
      { tema: 'Pela unidade dos cristãos', ref: 'Jo 17,20-21', destino: 'JHN/17/20',
        meditacao: '“Que todos sejam um.” A divisão entre os cristãos fere o Coração de Jesus. Reze pelos irmãos separados e pela unidade da Igreja.' },
      { tema: 'Pelos mansos e humildes e pelas crianças', ref: 'Mt 18,1-5', destino: 'MAT/18/1',
        meditacao: 'Jesus põe uma criança no meio dos discípulos e diz que o Reino é dos que se parecem com ela. Reze pelas crianças e peça para você um coração simples.' },
      { tema: 'Pelos que veneram e anunciam a misericórdia de Deus', ref: 'Lc 6,36-38', destino: 'LUK/6/36',
        meditacao: '“Sede misericordiosos como o vosso Pai é misericordioso.” Reze pelos que confiam na misericórdia e a praticam, e pergunte-se a quem você precisa perdoar.' },
      { tema: 'Pelas almas do purgatório', ref: '2Mc 12,43-45', destino: '2MA/12/43',
        meditacao: 'A Escritura chama de santo e piedoso o pensamento de rezar pelos mortos. Recorde pelo nome os seus falecidos e ofereça por eles a oração de hoje.' },
      { tema: 'Pelos que esfriaram na fé', ref: 'Ap 3,15-20', destino: 'REV/3/15',
        meditacao: 'Aos mornos, Jesus não fecha a porta: “Eis que estou à porta e bato.” Reze pelos que perderam o fervor e peça que o amor de Deus volte a aquecer os corações.' },
    ],
  },
];
