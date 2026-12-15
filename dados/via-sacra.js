/* Via-Sacra passo a passo: abertura, catorze estações e conclusão.
   Cada estação: titulo, ref (citação), destino (LIVRO/capítulo/versículo aberto pelo link), meditacao e oracao.
   Os textos usam o mesmo formato de dados/oracoes.js.
   As meditações e orações das estações são textos breves escritos para este aplicativo. */
window.VIA_SACRA = {
  abertura: `
Em nome do Pai e do Filho e do Espírito Santo. Amém.

> Recolha-se por um instante e ofereça esta Via-Sacra por uma intenção.

Senhor Jesus, quero acompanhar os vossos passos no caminho do Calvário. Dai-me a graça de contemplar o vosso amor, de me arrepender dos meus pecados e de carregar com fé a minha cruz de cada dia.

Maria, Mãe das Dores, que seguistes vosso Filho até a cruz, caminhai comigo. Amém.

> Se quiser, reze o {Ato de contrição|oracoes/ato-de-contricao} antes de começar.`,
  conclusao: `
Senhor Jesus, eu vos agradeço por ter percorrido convosco o caminho da cruz. O sepulcro não é o fim: ao terceiro dia ressuscitastes, e a vossa cruz se tornou fonte de vida.

Fazei que eu morra para o pecado e viva para vós, e que um dia participe da vossa ressurreição. Vós que viveis e reinais pelos séculos dos séculos. Amém.

> Pelas intenções do Santo Padre: {Pai-Nosso|oracoes/pai-nosso}, {Ave-Maria|oracoes/ave-maria} e {Glória ao Pai|oracoes/gloria-ao-pai}.

Em nome do Pai e do Filho e do Espírito Santo. Amém.`,
  estacoes: [
    { titulo: 'Jesus é condenado à morte', ref: 'Mt 27,22-26', destino: 'MAT/27/22',
      meditacao: 'Pilatos sabe que Jesus é inocente, mas cede à multidão e lava as mãos. Jesus não se defende: aceita em silêncio a sentença injusta, por amor a quem o condena.',
      oracao: 'Senhor Jesus, quantas vezes também eu julguei e condenei os outros, ou me calei diante da injustiça por medo. Dai-me um coração justo e misericordioso. Amém.' },
    { titulo: 'Jesus carrega a cruz', ref: 'Jo 19,16-17', destino: 'JHN/19/16',
      meditacao: 'Jesus recebe a cruz e a abraça. Não é só madeira que ele carrega: são os pecados e as dores de todos nós. Ele não foge do peso; põe-se a caminho.',
      oracao: 'Senhor Jesus, ensinai-me a aceitar a cruz de cada dia sem revolta e a carregá-la unido a vós. Amém.' },
    { titulo: 'Jesus cai pela primeira vez', ref: 'Is 53,4-6', destino: 'ISA/53/4',
      meditacao: 'Enfraquecido pelos açoites, Jesus cai sob o peso da cruz. O Filho de Deus conhece o chão das nossas fraquezas. E se levanta, para continuar o caminho.',
      oracao: 'Senhor Jesus, quando eu cair, não me deixeis ficar no chão. Dai-me humildade para reconhecer a queda e força para recomeçar. Amém.' },
    { titulo: 'Jesus encontra sua Mãe', ref: 'Lc 2,34-35', destino: 'LUK/2/34',
      meditacao: 'No meio da multidão, o olhar de Jesus encontra o de Maria. Ela não pode tirar-lhe a cruz, mas está ali. Cumpre-se a palavra de Simeão: uma espada atravessa a sua alma.',
      oracao: 'Maria, Mãe das Dores, ficai ao lado dos que sofrem e ensinai-me a permanecer junto de quem carrega a cruz. Amém.' },
    { titulo: 'Simão Cireneu ajuda Jesus a carregar a cruz', ref: 'Lc 23,26', destino: 'LUK/23/26',
      meditacao: 'Simão voltava do campo e foi obrigado a carregar a cruz atrás de Jesus. O que começou como imposição tornou-se graça: ele ajudou o próprio Deus.',
      oracao: 'Senhor Jesus, abri os meus olhos para as cruzes dos outros e fazei de mim um cireneu para quem precisa de ajuda. Amém.' },
    { titulo: 'Verônica enxuga o rosto de Jesus', ref: 'Is 53,2-3', destino: 'ISA/53/2',
      meditacao: 'Uma mulher vence o medo, atravessa os soldados e enxuga o rosto desfigurado de Jesus. Um gesto pequeno, de pura compaixão, que a tradição nunca esqueceu.',
      oracao: 'Senhor Jesus, gravai o vosso rosto no meu coração e dai-me coragem para reconhecer-vos e servir-vos nos que sofrem. Amém.' },
    { titulo: 'Jesus cai pela segunda vez', ref: '1Pd 2,21-24', destino: '1PE/2/21',
      meditacao: 'O caminho é longo e as forças diminuem. Jesus cai de novo. Ele conhece o cansaço de quem recai nas mesmas faltas e não desiste de nós.',
      oracao: 'Senhor Jesus, quando eu recair nos mesmos pecados, não me deixeis desanimar. Renovai em mim a confiança na vossa misericórdia. Amém.' },
    { titulo: 'Jesus consola as mulheres de Jerusalém', ref: 'Lc 23,27-31', destino: 'LUK/23/27',
      meditacao: 'Mesmo esgotado, Jesus para e fala às mulheres que choram por ele. Esquece a própria dor para pensar nelas e em seus filhos, e as chama à conversão.',
      oracao: 'Senhor Jesus, dai-me lágrimas de verdadeiro arrependimento e um coração atento à dor dos outros, mesmo quando eu mesmo sofro. Amém.' },
    { titulo: 'Jesus cai pela terceira vez', ref: 'Fl 2,5-8', destino: 'PHP/2/5',
      meditacao: 'Já perto do Calvário, Jesus cai pela terceira vez. Humilhou-se até o extremo, obediente até a morte. E ainda assim se levanta, para ir até o fim.',
      oracao: 'Senhor Jesus, sustentai os que não têm mais forças: os doentes, os desesperados, os que pensam em desistir. Levantai-nos convosco. Amém.' },
    { titulo: 'Jesus é despojado de suas vestes', ref: 'Jo 19,23-24', destino: 'JHN/19/23',
      meditacao: 'Tiram de Jesus até as roupas e as repartem entre si. Ele fica sem nada, exposto ao desprezo. Aquele que tudo criou se deixa despojar de tudo.',
      oracao: 'Senhor Jesus, libertai-me do apego às coisas e ensinai-me a respeitar a dignidade de cada pessoa. Amém.' },
    { titulo: 'Jesus é pregado na cruz', ref: 'Lc 23,33-34', destino: 'LUK/23/33',
      meditacao: 'Os cravos atravessam as mãos que abençoaram e curaram. E a resposta de Jesus é uma oração: “Pai, perdoa-lhes, porque não sabem o que fazem.”',
      oracao: 'Senhor Jesus, ensinai-me a perdoar a quem me feriu, como vós perdoastes do alto da cruz. Amém.' },
    { titulo: 'Jesus morre na cruz', ref: 'Lc 23,44-46', destino: 'LUK/23/44',
      silencio: true,
      meditacao: 'Às três da tarde, Jesus clama em alta voz: “Pai, em tuas mãos entrego o meu espírito.” E expira. Não há amor maior do que dar a vida.',
      oracao: 'Senhor Jesus, vós morrestes por mim. Eu vos adoro e vos agradeço. Recebei a minha vida em vossas mãos, agora e na hora da minha morte. Amém.' },
    { titulo: 'Jesus é descido da cruz', ref: 'Jo 19,38-40', destino: 'JHN/19/38',
      meditacao: 'O corpo sem vida de Jesus é descido da cruz e, segundo a tradição, colocado nos braços de sua Mãe. Maria o recebe como o recebeu em Belém, agora em silêncio e dor.',
      oracao: 'Maria, Mãe de piedade, acolhei em vossos braços os que morrem e consolai os que choram a perda de quem amam. Amém.' },
    { titulo: 'Jesus é sepultado', ref: 'Mt 27,57-60', destino: 'MAT/27/57',
      meditacao: 'José de Arimateia envolve o corpo em um lençol limpo e o deposita em um sepulcro novo. A pedra é rolada. Tudo parece terminado, mas o grão de trigo foi lançado à terra.',
      oracao: 'Senhor Jesus, nas horas de escuridão e de espera, guardai em mim a esperança da ressurreição. Amém.' },
  ],
};
