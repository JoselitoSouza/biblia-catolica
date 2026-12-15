/* Orações do aplicativo.
   Formato do texto (convertido em HTML por js/app.js):
     linha em branco  → novo parágrafo        "# Título"  → subtítulo
     "> texto"        → instrução (rubrica)    "- item"    → item de lista
     "V. " / "R. "    → versículo e resposta   {texto|destino} → link interno (ex.: {Lc 1,46-55|LUK/1/46} ou {Pai-Nosso|oracoes/pai-nosso})
   "hoje": sete textos, de domingo (0) a sábado (6); o do dia atual aparece em destaque. */
window.ORACOES = [
  {
    id: 'diarias',
    nome: 'Orações diárias',
    desc: 'As orações de todo dia, da manhã à noite.',
    itens: [
      { id: 'sinal-da-cruz', nome: 'Sinal da Cruz', texto: `
Pelo sinal da Santa Cruz, livrai-nos, Deus, nosso Senhor, dos nossos inimigos.

Em nome do Pai e do Filho e do Espírito Santo. Amém.` },

      { id: 'pai-nosso', nome: 'Pai-Nosso', texto: `
Pai nosso que estais nos céus,
santificado seja o vosso nome;
venha a nós o vosso reino,
seja feita a vossa vontade,
assim na terra como no céu.

O pão nosso de cada dia nos dai hoje;
perdoai-nos as nossas ofensas,
assim como nós perdoamos a quem nos tem ofendido;
e não nos deixeis cair em tentação,
mas livrai-nos do mal. Amém.` },

      { id: 'ave-maria', nome: 'Ave-Maria', texto: `
Ave Maria, cheia de graça, o Senhor é convosco;
bendita sois vós entre as mulheres,
e bendito é o fruto do vosso ventre, Jesus.

Santa Maria, Mãe de Deus,
rogai por nós, pecadores,
agora e na hora de nossa morte. Amém.` },

      { id: 'gloria-ao-pai', nome: 'Glória ao Pai', texto: `
Glória ao Pai e ao Filho e ao Espírito Santo.
Como era no princípio, agora e sempre. Amém.` },

      { id: 'credo', nome: 'Creio (Símbolo dos Apóstolos)', texto: `
Creio em Deus Pai todo-poderoso, criador do céu e da terra;
e em Jesus Cristo, seu único Filho, nosso Senhor;
que foi concebido pelo poder do Espírito Santo;
nasceu da Virgem Maria;
padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado;
desceu à mansão dos mortos;
ressuscitou ao terceiro dia;
subiu aos céus, está sentado à direita de Deus Pai todo-poderoso,
donde há de vir a julgar os vivos e os mortos.

Creio no Espírito Santo,
na santa Igreja católica,
na comunhão dos santos,
na remissão dos pecados,
na ressurreição da carne,
na vida eterna. Amém.` },

      { id: 'santo-anjo', nome: 'Santo Anjo do Senhor', texto: `
Santo Anjo do Senhor, meu zeloso guardador,
se a ti me confiou a piedade divina,
sempre me rege, me guarda, me governa e me ilumina. Amém.` },

      { id: 'salve-rainha', nome: 'Salve-Rainha', texto: `
Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve!
A vós bradamos, os degredados filhos de Eva.
A vós suspiramos, gemendo e chorando neste vale de lágrimas.

Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei,
e depois deste desterro mostrai-nos Jesus, bendito fruto do vosso ventre,
ó clemente, ó piedosa, ó doce sempre Virgem Maria.

V. Rogai por nós, Santa Mãe de Deus.
R. Para que sejamos dignos das promessas de Cristo. Amém.` },

      { id: 'oferecimento-do-dia', nome: 'Oferecimento do dia', texto: `
Ofereço-vos, ó meu Deus, em união com o Santíssimo Coração de Jesus, por meio do Coração Imaculado de Maria, as orações, obras, sofrimentos e alegrias deste dia, em reparação de nossas ofensas e por todas as intenções pelas quais o mesmo Divino Coração está continuamente intercedendo e sacrificando-se em nossos altares.

Eu vo-los ofereço, de modo particular, pelas intenções do Santo Padre para este mês. Amém.` },

      { id: 'oracao-da-manha', nome: 'Oração da manhã', texto: `
Senhor Deus todo-poderoso, que nos fizestes chegar ao começo deste dia, salvai-nos hoje com o vosso poder, para que não caiamos em nenhum pecado e façamos sempre a vossa vontade em nossos pensamentos, palavras e ações. Por Cristo, nosso Senhor. Amém.

> Pode-se continuar com o {Oferecimento do dia|oracoes/oferecimento-do-dia}, o {Pai-Nosso|oracoes/pai-nosso}, a {Ave-Maria|oracoes/ave-maria} e o {Santo Anjo|oracoes/santo-anjo}.` },

      { id: 'oracao-da-noite', nome: 'Oração da noite', texto: `
Meu Deus, eu vos adoro e vos amo de todo o coração. Dou-vos graças por me terdes criado, feito cristão e conservado neste dia.

Perdoai-me o mal que hoje cometi e, se algum bem fiz, aceitai-o. Guardai-me durante o repouso e livrai-me dos perigos. A vossa graça esteja sempre comigo e com todos os meus entes queridos. Amém.

> É um bom momento para um breve exame de consciência e o {Ato de contrição|oracoes/ato-de-contricao}.` },

      { id: 'ato-de-contricao', nome: 'Ato de contrição', texto: `
# Forma breve

Meu Deus, eu me arrependo de todo o coração de vos ter ofendido, porque sois tão bom e amável. Prometo, com a vossa graça, esforçar-me para ser bom. Meu Jesus, misericórdia!

# Forma tradicional

Senhor meu Jesus Cristo, Deus e homem verdadeiro, Criador e Redentor meu, por serdes vós quem sois, sumamente bom e digno de ser amado sobre todas as coisas, e porque vos amo e estimo, pesa-me, Senhor, de todo o meu coração, de vos ter ofendido; pesa-me também por ter perdido o céu e merecido o inferno; e proponho firmemente, ajudado com o auxílio da vossa divina graça, emendar-me e nunca mais vos tornar a ofender. Espero alcançar o perdão de minhas culpas pela vossa infinita misericórdia. Amém.` },

      { id: 'refeicoes', nome: 'Antes e depois das refeições', texto: `
# Antes

Abençoai, Senhor, a nós e a estes alimentos que recebemos de vossa bondade. Por Cristo, nosso Senhor. Amém.

# Depois

Nós vos damos graças, Senhor, por todos os vossos benefícios. Vós que viveis e reinais pelos séculos dos séculos. Amém.` },

      { id: 'angelus', nome: 'Angelus (O Anjo do Senhor)', texto: `
> Reza-se às 6h, ao meio-dia e às 18h. No Tempo Pascal é substituído pela {Rainha do Céu|oracoes/rainha-do-ceu}.

V. O Anjo do Senhor anunciou a Maria.
R. E ela concebeu do Espírito Santo.

> Ave-Maria…

V. Eis aqui a serva do Senhor.
R. Faça-se em mim segundo a vossa palavra.

> Ave-Maria…

V. E o Verbo se fez carne.
R. E habitou entre nós.

> Ave-Maria…

V. Rogai por nós, Santa Mãe de Deus.
R. Para que sejamos dignos das promessas de Cristo.

Oremos: Infundi, Senhor, a vossa graça em nossas almas, para que nós, que pela anunciação do Anjo conhecemos a encarnação de Jesus Cristo, vosso Filho, cheguemos, por sua paixão e cruz, à glória da ressurreição. Pelo mesmo Cristo, nosso Senhor. Amém.

> Glória ao Pai… (três vezes)` },

      { id: 'rainha-do-ceu', nome: 'Rainha do Céu (Regina Caeli)', texto: `
> Reza-se no lugar do Angelus durante o Tempo Pascal.

V. Rainha do céu, alegrai-vos, aleluia.
R. Porque quem merecestes trazer em vosso seio, aleluia.

V. Ressuscitou como disse, aleluia.
R. Rogai a Deus por nós, aleluia.

V. Alegrai-vos e exultai, ó Virgem Maria, aleluia.
R. Porque o Senhor ressuscitou verdadeiramente, aleluia.

Oremos: Ó Deus, que vos dignastes alegrar o mundo com a ressurreição do vosso Filho, Jesus Cristo, Senhor nosso, concedei-nos, vo-lo suplicamos, que por sua Mãe, a Virgem Maria, alcancemos as alegrias da vida eterna. Por Cristo, nosso Senhor. Amém.` },

      { id: 'vinde-espirito-santo', nome: 'Vinde, Espírito Santo', texto: `
Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor.

V. Enviai o vosso Espírito e tudo será criado.
R. E renovareis a face da terra.

Oremos: Ó Deus, que instruístes os corações dos vossos fiéis com a luz do Espírito Santo, fazei que apreciemos retamente todas as coisas segundo o mesmo Espírito e gozemos sempre da sua consolação. Por Cristo, Senhor nosso. Amém.` },
    ],
  },

  {
    id: 'consagracao',
    nome: 'Orações de consagração',
    desc: 'Para entregar a vida a Deus, por Maria e pelos santos.',
    itens: [
      { id: 'consagracao-nossa-senhora', nome: 'Consagração a Nossa Senhora', texto: `
Ó Senhora minha, ó minha Mãe, eu me ofereço todo a vós e, em prova da minha devoção para convosco, vos consagro neste dia meus olhos, meus ouvidos, minha boca, meu coração e inteiramente todo o meu ser.

E porque assim sou vosso, ó incomparável Mãe, guardai-me e defendei-me como coisa e propriedade vossa. Amém.

> À noite, diz-se “nesta noite” no lugar de “neste dia”.` },

      { id: 'consagracao-aparecida', nome: 'Consagração a Nossa Senhora Aparecida', texto: `
Ó Maria Santíssima, pelos méritos de nosso Senhor Jesus Cristo, em vossa querida imagem de Aparecida, espalhais inúmeros benefícios sobre todo o Brasil.

Eu, embora indigno de pertencer ao número de vossos filhos e filhas, mas cheio do desejo de participar dos benefícios de vossa misericórdia, prostrado a vossos pés, consagro-vos o meu entendimento, para que sempre pense no amor que mereceis; consagro-vos a minha língua, para que sempre vos louve e propague a vossa devoção; consagro-vos o meu coração, para que, depois de Deus, vos ame sobre todas as coisas.

Recebei-me, ó Rainha incomparável, vós que o Cristo crucificado deu-nos por Mãe, no ditoso número de vossos filhos e filhas; acolhei-me debaixo de vossa proteção; socorrei-me em todas as minhas necessidades, espirituais e temporais, sobretudo na hora de minha morte.

Abençoai-me, ó celestial cooperadora, e com vossa poderosa intercessão fortalecei-me em minha fraqueza, a fim de que, servindo-vos fielmente nesta vida, possa louvar-vos, amar-vos e dar-vos graças no céu, por toda a eternidade. Assim seja!` },

      { id: 'consagracao-montfort', nome: 'Consagração a Jesus por Maria (fórmula breve)', texto: `
> Renovação breve da consagração ensinada por São Luís Maria Grignion de Montfort.

Sou todo vosso, e tudo o que tenho é vosso, ó meu amável Jesus, por Maria, vossa Mãe santíssima. Amém.` },

      { id: 'consagracao-sagrado-coracao', nome: 'Consagração ao Sagrado Coração de Jesus', texto: `
> Oração de Santa Margarida Maria Alacoque.

Eu, (dizer o nome), vos dou e consagro, ó Sagrado Coração de Jesus Cristo, a minha pessoa e a minha vida, as minhas ações, penas e sofrimentos, para não mais me servir de parte alguma do meu ser, senão para vos honrar, amar e glorificar.

É esta a minha vontade irrevogável: ser todo vosso e tudo fazer por vosso amor, renunciando de todo o meu coração a tudo quanto vos possa desagradar.

Tomo-vos, pois, ó Sagrado Coração, por único objeto do meu amor, protetor da minha vida, segurança da minha salvação, remédio da minha fragilidade e da minha inconstância, reparador de todos os defeitos da minha vida e meu asilo seguro na hora da minha morte.

Sede, ó Coração de bondade, a minha justificação diante de Deus, vosso Pai, e afastai de mim os castigos de sua justa cólera. Ó Coração de amor, ponho em vós toda a minha confiança, pois tudo temo da minha malícia e fraqueza, mas tudo espero da vossa bondade.

Consumi, pois, em mim tudo o que vos possa desagradar ou resistir. Que o vosso puro amor se imprima tão profundamente no meu coração, que eu nunca mais vos possa esquecer, nem de vós me separar.

Suplico-vos, por todas as vossas bondades, que o meu nome seja escrito em vós, pois quero fazer consistir toda a minha felicidade e toda a minha glória em viver e morrer como vosso escravo. Amém.` },

      { id: 'consagracao-espirito-santo', nome: 'Consagração ao Espírito Santo', texto: `
Ó Espírito Santo, divino Espírito de luz e amor, eu vos consagro a minha inteligência, o meu coração, a minha vontade e todo o meu ser, no tempo e na eternidade.

Que a minha inteligência seja sempre dócil às vossas celestes inspirações e à doutrina da santa Igreja católica, da qual sois o guia infalível. Que o meu coração seja sempre inflamado do amor de Deus e do próximo. Que a minha vontade seja sempre conforme à vontade divina.

E que toda a minha vida seja uma imitação fiel da vida e das virtudes de nosso Senhor e Salvador Jesus Cristo, a quem, com o Pai e convosco, sejam dadas honra e glória para sempre. Amém.` },
    ],
  },

  {
    id: 'horas',
    nome: 'Liturgia das Horas (resumo)',
    desc: 'Um guia para rezar com a Igreja ao longo do dia.',
    itens: [
      { id: 'horas-o-que-e', nome: 'O que é a Liturgia das Horas', texto: `
A Liturgia das Horas (ou Ofício Divino) é a oração oficial da Igreja, que santifica as horas do dia com salmos, cânticos, leituras da Palavra de Deus e preces. É rezada por bispos, padres, diáconos e religiosos, e a Igreja convida também os leigos a rezá-la, sozinhos, em família ou em comunidade.

# As horas do dia

- Ofício das Leituras: a qualquer hora; salmos e duas leituras mais longas (bíblica e dos Santos Padres).
- Laudes (oração da manhã): ao começar o dia. Hora principal.
- Hora Média: às 9h (Terça), 12h (Sexta) ou 15h (Noa).
- Vésperas (oração da tarde): ao cair da tarde. Hora principal.
- Completas: antes de dormir.

# Como começa cada hora

V. Vinde, ó Deus, em meu auxílio.
R. Socorrei-me sem demora.

> Glória ao Pai… Como era no princípio… (Aleluia, fora da Quaresma.)

> Na primeira oração do dia, começa-se com: “Abri os meus lábios, ó Senhor. E minha boca anunciará vosso louvor”, seguido do {Salmo 95 (94)|PSA/95}.

# Sobre este resumo

Os salmos, antífonas e orações de Laudes e Vésperas mudam a cada dia, num ciclo de quatro semanas (o Saltério), e nas festas. Este guia mostra a estrutura de cada hora e indica os textos que estão na Bíblia do aplicativo. Para rezar o ofício completo de cada dia, use o livro da Liturgia das Horas.` },

      { id: 'horas-laudes', nome: 'Laudes (oração da manhã)', texto: `
> Estrutura da oração da manhã.

- Abertura: “Vinde, ó Deus, em meu auxílio…” e Glória ao Pai.
- Hino.
- Salmodia: um salmo da manhã, um cântico do Antigo Testamento e um salmo de louvor, cada um com sua antífona.
- Leitura breve da Palavra de Deus e responsório.
- Cântico de Zacarias (Benedictus): {Lc 1,68-79|LUK/1/68}.
- Preces, consagrando a Deus o dia e o trabalho.
- {Pai-Nosso|oracoes/pai-nosso}.
- Oração conclusiva e bênção.

# Para rezar de forma simples

> Quem não tem o livro pode rezar um salmo de louvor da Bíblia, como o {Salmo 63 (62)|PSA/63}, o {Salmo 100 (99)|PSA/100} ou o {Salmo 150|PSA/150}, ler o Evangelho do dia na Liturgia Diária, rezar o Cântico de Zacarias e concluir com o Pai-Nosso.

# Conclusão

V. O Senhor nos abençoe, nos livre de todo mal e nos conduza à vida eterna.
R. Amém.` },

      { id: 'horas-vesperas', nome: 'Vésperas (oração da tarde)', texto: `
> Estrutura da oração da tarde.

- Abertura: “Vinde, ó Deus, em meu auxílio…” e Glória ao Pai.
- Hino.
- Salmodia: dois salmos e um cântico do Novo Testamento, cada um com sua antífona.
- Leitura breve da Palavra de Deus e responsório.
- Cântico de Maria (Magnificat): {Lc 1,46-55|LUK/1/46}.
- Preces de intercessão; a última é sempre pelos falecidos.
- {Pai-Nosso|oracoes/pai-nosso}.
- Oração conclusiva e bênção.

# Para rezar de forma simples

> Quem não tem o livro pode rezar um salmo da Bíblia, como o {Salmo 141 (140)|PSA/141}, o {Salmo 113 (112)|PSA/113} ou o {Salmo 121 (120)|PSA/121}, rezar o Magnificat, apresentar a Deus as intenções do dia e concluir com o Pai-Nosso.

# Conclusão

V. O Senhor nos abençoe, nos livre de todo mal e nos conduza à vida eterna.
R. Amém.` },

      { id: 'horas-completas', nome: 'Completas (antes de dormir)',
        hoje: [
          'Completas de domingo: {Salmo 91 (90)|PSA/91}',
          'Completas de segunda-feira: {Salmo 86 (85)|PSA/86}',
          'Completas de terça-feira: {Salmo 143 (142),1-11|PSA/143}',
          'Completas de quarta-feira: {Salmo 31 (30),2-6|PSA/31} e {Salmo 130 (129)|PSA/130}',
          'Completas de quinta-feira: {Salmo 16 (15)|PSA/16}',
          'Completas de sexta-feira: {Salmo 88 (87)|PSA/88}',
          'Completas de sábado: {Salmo 4|PSA/4} e {Salmo 134 (133)|PSA/134}',
        ],
        texto: `
> As Completas têm um ciclo de uma semana só, por isso é a hora mais fácil de rezar todos os dias.

V. Vinde, ó Deus, em meu auxílio.
R. Socorrei-me sem demora.

> Glória ao Pai… (Aleluia.)

# Exame de consciência

> Em silêncio, recorda-se o dia e pede-se perdão. Pode-se rezar o {Ato de contrição|oracoes/ato-de-contricao}.

# Salmo do dia

- Domingo: {Salmo 91 (90)|PSA/91}
- Segunda-feira: {Salmo 86 (85)|PSA/86}
- Terça-feira: {Salmo 143 (142),1-11|PSA/143}
- Quarta-feira: {Salmo 31 (30),2-6|PSA/31} e {Salmo 130 (129)|PSA/130}
- Quinta-feira: {Salmo 16 (15)|PSA/16}
- Sexta-feira: {Salmo 88 (87)|PSA/88}
- Sábado: {Salmo 4|PSA/4} e {Salmo 134 (133)|PSA/134}

> O número entre parênteses é o da numeração litúrgica; o primeiro é o da Bíblia do aplicativo.

# Leitura breve e responsório

V. Senhor, em vossas mãos eu entrego o meu espírito.
R. Senhor, em vossas mãos eu entrego o meu espírito.

# Cântico de Simeão

> Reza-se o Nunc dimittis: {Lc 2,29-32|LUK/2/29}.

# Conclusão

V. O Senhor todo-poderoso nos conceda uma noite tranquila e, no fim da vida, uma morte santa.
R. Amém.

> Termina-se com uma antífona de Nossa Senhora, como a {Salve-Rainha|oracoes/salve-rainha} ou, no Tempo Pascal, a {Rainha do Céu|oracoes/rainha-do-ceu}.` },

      { id: 'horas-canticos', nome: 'Cânticos evangélicos', texto: `
Os três cânticos do Evangelho de Lucas são o ponto alto das horas em que são rezados. Faz-se o sinal da cruz ao começá-los.

- Laudes: Cântico de Zacarias (Benedictus), {Lc 1,68-79|LUK/1/68}
- Vésperas: Cântico de Maria (Magnificat), {Lc 1,46-55|LUK/1/46}
- Completas: Cântico de Simeão (Nunc dimittis), {Lc 2,29-32|LUK/2/29}

> Cada cântico termina com o Glória ao Pai.` },
    ],
  },

  {
    id: 'tercos',
    nome: 'Terços',
    desc: 'O Santo Terço e outros terços de devoção.',
    itens: [
      { id: 'santo-terco', nome: 'Santo Terço (Rosário)',
        hoje: [
          'Hoje, domingo, rezam-se os Mistérios Gloriosos.',
          'Hoje, segunda-feira, rezam-se os Mistérios Gozosos.',
          'Hoje, terça-feira, rezam-se os Mistérios Dolorosos.',
          'Hoje, quarta-feira, rezam-se os Mistérios Gloriosos.',
          'Hoje, quinta-feira, rezam-se os Mistérios Luminosos.',
          'Hoje, sexta-feira, rezam-se os Mistérios Dolorosos.',
          'Hoje, sábado, rezam-se os Mistérios Gozosos.',
        ],
        texto: `
# Como rezar

- Segurando a cruz: {Sinal da Cruz|oracoes/sinal-da-cruz} e {Creio|oracoes/credo}.
- Na primeira conta: {Pai-Nosso|oracoes/pai-nosso}.
- Nas três contas seguintes: três {Ave-Marias|oracoes/ave-maria}, pedindo fé, esperança e caridade; depois, {Glória ao Pai|oracoes/gloria-ao-pai}.
- Em cada uma das cinco dezenas: anuncia-se o mistério, reza-se um Pai-Nosso, dez Ave-Marias e o Glória ao Pai, seguido da jaculatória.
- Ao final: {Salve-Rainha|oracoes/salve-rainha}.

# Jaculatória (depois de cada Glória)

Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu e socorrei principalmente as que mais precisarem.

# Mistérios Gozosos (segunda-feira e sábado)

- 1º: A anunciação do anjo a Maria. {Lc 1,26-38|LUK/1/26}
- 2º: A visita de Maria a Isabel. {Lc 1,39-56|LUK/1/39}
- 3º: O nascimento de Jesus em Belém. {Lc 2,1-20|LUK/2/1}
- 4º: A apresentação de Jesus no templo. {Lc 2,22-38|LUK/2/22}
- 5º: A perda e o encontro de Jesus no templo. {Lc 2,41-52|LUK/2/41}

# Mistérios Luminosos (quinta-feira)

- 1º: O batismo de Jesus no Jordão. {Mt 3,13-17|MAT/3/13}
- 2º: As bodas de Caná. {Jo 2,1-11|JHN/2/1}
- 3º: O anúncio do Reino de Deus e o convite à conversão. {Mc 1,14-15|MRK/1/14}
- 4º: A transfiguração de Jesus. {Lc 9,28-36|LUK/9/28}
- 5º: A instituição da Eucaristia. {Lc 22,14-20|LUK/22/14}

# Mistérios Dolorosos (terça-feira e sexta-feira)

- 1º: A agonia de Jesus no horto. {Lc 22,39-46|LUK/22/39}
- 2º: A flagelação de Jesus. {Jo 19,1|JHN/19/1}
- 3º: A coroação de espinhos. {Mt 27,27-31|MAT/27/27}
- 4º: Jesus carrega a cruz até o Calvário. {Jo 19,16-17|JHN/19/16}
- 5º: A crucificação e morte de Jesus. {Lc 23,33-46|LUK/23/33}

# Mistérios Gloriosos (quarta-feira e domingo)

- 1º: A ressurreição de Jesus. {Mt 28,1-10|MAT/28/1}
- 2º: A ascensão de Jesus ao céu. {At 1,6-11|ACT/1/6}
- 3º: A vinda do Espírito Santo sobre os apóstolos. {At 2,1-13|ACT/2/1}
- 4º: A assunção de Maria ao céu.
- 5º: A coroação de Maria como Rainha do céu e da terra. {Ap 12,1|REV/12/1}

> O Rosário completo reúne os quatro grupos de mistérios (vinte dezenas). O Terço é uma dessas partes, com cinco dezenas.` },

      { id: 'terco-misericordia', nome: 'Terço da Divina Misericórdia', texto: `
> Reza-se com um terço comum, de preferência às 15h, a Hora da Misericórdia.

# No início

> {Pai-Nosso|oracoes/pai-nosso}, {Ave-Maria|oracoes/ave-maria} e {Creio|oracoes/credo}.

# Nas contas grandes (do Pai-Nosso)

Eterno Pai, eu vos ofereço o Corpo e o Sangue, a Alma e a Divindade de vosso diletíssimo Filho, nosso Senhor Jesus Cristo, em expiação dos nossos pecados e dos do mundo inteiro.

# Nas contas pequenas (das Ave-Marias), dez vezes

Pela sua dolorosa Paixão, tende misericórdia de nós e do mundo inteiro.

# No final, três vezes

Deus Santo, Deus Forte, Deus Imortal, tende piedade de nós e do mundo inteiro.

# Jaculatória

Ó Sangue e Água que jorrastes do Coração de Jesus como fonte de misericórdia para nós, eu confio em vós!` },

      { id: 'terco-santas-chagas', nome: 'Terço das Santas Chagas', texto: `
# No início

Ó Jesus, divino Redentor, sede misericordioso para conosco e para com o mundo inteiro. Amém.

Deus Santo, Deus Forte, Deus Imortal, tende piedade de nós e do mundo inteiro. Amém.

Graça e misericórdia, ó meu Jesus, durante os perigos presentes; cobri-nos com o vosso preciosíssimo Sangue. Amém.

Eterno Pai, tende misericórdia de nós, pelo Sangue de Jesus Cristo, vosso único Filho; tende misericórdia de nós, nós vos suplicamos. Amém, amém, amém.

# Nas contas grandes

Eterno Pai, eu vos ofereço as Chagas de nosso Senhor Jesus Cristo, para curar as chagas de nossas almas.

# Nas contas pequenas, dez vezes

Meu Jesus, perdão e misericórdia, pelos méritos de vossas santas Chagas.

# No final, três vezes

Eterno Pai, eu vos ofereço as Chagas de nosso Senhor Jesus Cristo, para curar as chagas de nossas almas.` },

      { id: 'terco-providencia', nome: 'Terço da Divina Providência', texto: `
# No início

> {Creio|oracoes/credo}.

# Nas contas grandes

Mãe da Divina Providência, providenciai!

# Nas contas pequenas, dez vezes

Deus provê, Deus proverá, sua misericórdia não faltará!

# No final

Vinde, Maria, chegou o momento.
Valei-nos agora e em todo tormento.
Mãe da Providência, prestai-nos auxílio
no sofrimento da terra e no exílio.
Mostrai que sois Mãe de amor e bondade,
agora que é grande a necessidade. Amém.` },

      { id: 'terco-libertacao', nome: 'Terço da Libertação', texto: `
# No início

> {Creio|oracoes/credo}.

# Nas contas grandes

Se Jesus me libertar, serei verdadeiramente livre!

# Nas contas pequenas, dez vezes

Jesus, tem piedade de mim! Jesus, cura-me! Jesus, salva-me! Jesus, liberta-me!

# No final

> {Salve-Rainha|oracoes/salve-rainha}.

> Pode-se rezar por outra pessoa ou pela família, trocando “me” por “o”, “a” ou “nos”.` },
    ],
  },

  {
    id: 'marianas',
    nome: 'Orações a Nossa Senhora',
    desc: 'Súplicas e louvores à Mãe de Deus.',
    itens: [
      { id: 'lembrai-vos', nome: 'Lembrai-vos', texto: `
Lembrai-vos, ó piíssima Virgem Maria, que nunca se ouviu dizer que algum daqueles que têm recorrido à vossa proteção, implorado a vossa assistência e reclamado o vosso socorro, fosse por vós desamparado.

Animado eu, pois, de igual confiança, a vós, ó Virgem entre todas singular, como a Mãe recorro; de vós me valho e, gemendo sob o peso dos meus pecados, me prostro aos vossos pés.

Não desprezeis as minhas súplicas, ó Mãe do Filho de Deus humanado, mas dignai-vos de as ouvir propícia e de me alcançar o que vos rogo. Amém.` },

      { id: 'a-vossa-protecao', nome: 'À vossa proteção', texto: `
À vossa proteção recorremos, Santa Mãe de Deus; não desprezeis as nossas súplicas em nossas necessidades, mas livrai-nos sempre de todos os perigos, ó Virgem gloriosa e bendita. Amém.` },

      { id: 'ladainha-nossa-senhora', nome: 'Ladainha de Nossa Senhora', texto: `
Senhor, tende piedade de nós.
Cristo, tende piedade de nós.
Senhor, tende piedade de nós.
Jesus Cristo, ouvi-nos.
Jesus Cristo, atendei-nos.

Deus Pai do céu, tende piedade de nós.
Deus Filho, Redentor do mundo, tende piedade de nós.
Deus Espírito Santo, tende piedade de nós.
Santíssima Trindade, que sois um só Deus, tende piedade de nós.

> A cada invocação responde-se: rogai por nós.

Santa Maria,
Santa Mãe de Deus,
Santa Virgem das virgens,
Mãe de Cristo,
Mãe da Igreja,
Mãe de misericórdia,
Mãe da divina graça,
Mãe da esperança,
Mãe puríssima,
Mãe castíssima,
Mãe sempre virgem,
Mãe imaculada,
Mãe digna de amor,
Mãe admirável,
Mãe do bom conselho,
Mãe do Criador,
Mãe do Salvador,

Virgem prudentíssima,
Virgem venerável,
Virgem louvável,
Virgem poderosa,
Virgem clemente,
Virgem fiel,

Espelho de justiça,
Sede da sabedoria,
Causa da nossa alegria,
Vaso espiritual,
Vaso honorífico,
Vaso insigne de devoção,
Rosa mística,
Torre de Davi,
Torre de marfim,
Casa de ouro,
Arca da aliança,
Porta do céu,
Estrela da manhã,
Saúde dos enfermos,
Refúgio dos pecadores,
Conforto dos migrantes,
Consoladora dos aflitos,
Auxílio dos cristãos,

Rainha dos anjos,
Rainha dos patriarcas,
Rainha dos profetas,
Rainha dos apóstolos,
Rainha dos mártires,
Rainha dos confessores,
Rainha das virgens,
Rainha de todos os santos,
Rainha concebida sem pecado original,
Rainha assunta ao céu,
Rainha do santo rosário,
Rainha da família,
Rainha da paz,

Cordeiro de Deus, que tirais o pecado do mundo, perdoai-nos, Senhor.
Cordeiro de Deus, que tirais o pecado do mundo, ouvi-nos, Senhor.
Cordeiro de Deus, que tirais o pecado do mundo, tende piedade de nós.

V. Rogai por nós, Santa Mãe de Deus.
R. Para que sejamos dignos das promessas de Cristo.

Oremos: Senhor Deus, nós vos suplicamos que concedais aos vossos servos perpétua saúde de alma e de corpo; e que, pela gloriosa intercessão da bem-aventurada sempre Virgem Maria, sejamos livres da presente tristeza e gozemos da eterna alegria. Por Cristo, nosso Senhor. Amém.` },
    ],
  },

  {
    id: 'santos',
    nome: 'Anjos e santos',
    desc: 'Orações aos santos e de santos.',
    itens: [
      { id: 'sao-miguel', nome: 'Oração a São Miguel Arcanjo', texto: `
São Miguel Arcanjo, defendei-nos no combate; sede o nosso refúgio contra as maldades e ciladas do demônio.

Ordene-lhe Deus, instantemente o pedimos; e vós, príncipe da milícia celeste, pela virtude divina, precipitai no inferno a Satanás e aos outros espíritos malignos que andam pelo mundo para perder as almas. Amém.` },

      { id: 'sao-jose', nome: 'Oração a São José', texto: `
A vós, São José, recorremos em nossa tribulação e, depois de ter implorado o auxílio de vossa santíssima esposa, cheios de confiança solicitamos também o vosso patrocínio.

Por esse laço sagrado de caridade que vos uniu à Virgem Imaculada, Mãe de Deus, e pelo amor paternal que tivestes ao Menino Jesus, ardentemente suplicamos que lanceis um olhar benigno sobre a herança que Jesus Cristo conquistou com o seu sangue, e nos socorrais em nossas necessidades com o vosso auxílio e poder.

Protegei, ó guarda providente da divina Família, a raça eleita de Jesus Cristo. Afastai para longe de nós, ó pai amantíssimo, a peste do erro e do vício. Assisti-nos do alto do céu, ó nosso fortíssimo sustentáculo, na luta contra o poder das trevas; e assim como outrora salvastes da morte a vida ameaçada do Menino Jesus, assim também defendei agora a santa Igreja de Deus das ciladas de seus inimigos e de toda adversidade.

Amparai a cada um de nós com o vosso constante patrocínio, a fim de que, a vosso exemplo e sustentados com o vosso auxílio, possamos viver virtuosamente, morrer piedosamente e obter no céu a eterna bem-aventurança. Amém.` },

      { id: 'sao-bento', nome: 'Oração de São Bento', texto: `
> Oração da medalha de São Bento.

A Cruz Sagrada seja a minha luz,
não seja o dragão o meu guia.
Retira-te, Satanás!
Nunca me aconselhes coisas vãs.
É mau o que tu me ofereces,
bebe tu mesmo o teu veneno!` },

      { id: 'sao-francisco', nome: 'Oração de São Francisco (Oração pela paz)', texto: `
Senhor, fazei de mim um instrumento de vossa paz.
Onde houver ódio, que eu leve o amor;
onde houver ofensa, que eu leve o perdão;
onde houver discórdia, que eu leve a união;
onde houver dúvida, que eu leve a fé;
onde houver erro, que eu leve a verdade;
onde houver desespero, que eu leve a esperança;
onde houver tristeza, que eu leve a alegria;
onde houver trevas, que eu leve a luz.

Ó Mestre, fazei que eu procure mais
consolar que ser consolado;
compreender que ser compreendido;
amar que ser amado.

Pois é dando que se recebe,
é perdoando que se é perdoado,
e é morrendo que se vive para a vida eterna. Amém.` },
    ],
  },

  {
    id: 'eucaristia',
    nome: 'Eucaristia e adoração',
    desc: 'Para a comunhão e diante do Santíssimo.',
    itens: [
      { id: 'comunhao-espiritual', nome: 'Comunhão espiritual', texto: `
> Oração de Santo Afonso Maria de Ligório, para quando não se pode comungar.

Meu Jesus, eu creio que estais presente no Santíssimo Sacramento do altar. Amo-vos sobre todas as coisas e minha alma suspira por vós.

Mas, como não posso receber-vos agora sacramentalmente, vinde ao menos espiritualmente ao meu coração. Abraço-me convosco como se já estivésseis comigo; uno-me inteiramente a vós. Não permitais, Senhor, que eu torne a separar-me de vós. Amém.` },

      { id: 'alma-de-cristo', nome: 'Alma de Cristo', texto: `
Alma de Cristo, santificai-me.
Corpo de Cristo, salvai-me.
Sangue de Cristo, inebriai-me.
Água do lado de Cristo, lavai-me.
Paixão de Cristo, confortai-me.
Ó bom Jesus, ouvi-me.
Dentro de vossas chagas, escondei-me.
Não permitais que me separe de vós.
Do espírito maligno, defendei-me.
Na hora da minha morte, chamai-me
e mandai-me ir para vós,
para que com os vossos santos vos louve
por todos os séculos dos séculos. Amém.` },

      { id: 'louvores-divinos', nome: 'Louvores divinos (Bendito seja Deus)', texto: `
Bendito seja Deus.
Bendito seja o seu santo nome.
Bendito seja Jesus Cristo, verdadeiro Deus e verdadeiro homem.
Bendito seja o nome de Jesus.
Bendito seja o seu sacratíssimo Coração.
Bendito seja o seu preciosíssimo Sangue.
Bendito seja Jesus no Santíssimo Sacramento do altar.
Bendito seja o Espírito Santo Paráclito.
Bendita seja a grande Mãe de Deus, Maria Santíssima.
Bendita seja a sua santa e imaculada Conceição.
Bendita seja a sua gloriosa Assunção.
Bendito seja o nome de Maria, Virgem e Mãe.
Bendito seja São José, seu castíssimo esposo.
Bendito seja Deus nos seus anjos e nos seus santos.

> Jaculatória ao Santíssimo:

Graças e louvores se deem a todo momento ao Santíssimo e Diviníssimo Sacramento.` },
    ],
  },

  {
    id: 'outras',
    nome: 'Outras devoções',
    desc: 'Via-Sacra e oração pelos falecidos.',
    itens: [
      { id: 'via-sacra', nome: 'Via-Sacra', texto: `
> Reza-se especialmente nas sextas-feiras e na Quaresma, meditando o caminho de Jesus até a cruz.

# Em cada estação

V. Nós vos adoramos, Senhor Jesus Cristo, e vos bendizemos.
R. Porque pela vossa santa cruz remistes o mundo.

> Medita-se a estação em silêncio e reza-se um {Pai-Nosso|oracoes/pai-nosso}, uma {Ave-Maria|oracoes/ave-maria} e um {Glória ao Pai|oracoes/gloria-ao-pai}.

# As catorze estações

- 1ª: Jesus é condenado à morte.
- 2ª: Jesus carrega a cruz.
- 3ª: Jesus cai pela primeira vez.
- 4ª: Jesus encontra sua Mãe.
- 5ª: Simão Cireneu ajuda Jesus a carregar a cruz.
- 6ª: Verônica enxuga o rosto de Jesus.
- 7ª: Jesus cai pela segunda vez.
- 8ª: Jesus consola as mulheres de Jerusalém.
- 9ª: Jesus cai pela terceira vez.
- 10ª: Jesus é despojado de suas vestes.
- 11ª: Jesus é pregado na cruz.
- 12ª: Jesus morre na cruz.
- 13ª: Jesus é descido da cruz.
- 14ª: Jesus é sepultado.

> A narração da Paixão está em {Mt 26|MAT/26}–{27|MAT/27}, {Mc 14|MRK/14}–{15|MRK/15}, {Lc 22|LUK/22}–{23|LUK/23} e {Jo 18|JHN/18}–{19|JHN/19}.` },

      { id: 'pelos-falecidos', nome: 'Pelos fiéis falecidos', texto: `
V. Dai-lhes, Senhor, o descanso eterno.
R. E a luz perpétua os ilumine.

V. Descansem em paz.
R. Amém.` },
    ],
  },
];

/* Terço interativo: mistérios de cada grupo e o grupo de cada dia da semana (domingo = 0).
   "destino" é o trecho da Bíblia aberto pelo link da leitura (LIVRO/capítulo/versículo). */
window.TERCO = {
  dias: ['gloriosos', 'gozosos', 'dolorosos', 'gloriosos', 'luminosos', 'dolorosos', 'gozosos'],
  jaculatoria: 'Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu e socorrei principalmente as que mais precisarem.',
  conclusao: `Em nome do Pai e do Filho e do Espírito Santo. Amém.

> Que Nossa Senhora apresente a Deus as suas intenções e acompanhe você neste dia.`,
  misterios: [
    { id: 'gozosos', nome: 'Mistérios Gozosos', curto: 'Gozosos', singular: 'gozoso', itens: [
      { titulo: 'A anunciação do anjo a Maria.', ref: 'Lc 1,26-38', destino: 'LUK/1/26' },
      { titulo: 'A visita de Maria a Isabel.', ref: 'Lc 1,39-56', destino: 'LUK/1/39' },
      { titulo: 'O nascimento de Jesus em Belém.', ref: 'Lc 2,1-20', destino: 'LUK/2/1' },
      { titulo: 'A apresentação de Jesus no templo.', ref: 'Lc 2,22-38', destino: 'LUK/2/22' },
      { titulo: 'A perda e o encontro de Jesus no templo.', ref: 'Lc 2,41-52', destino: 'LUK/2/41' },
    ] },
    { id: 'luminosos', nome: 'Mistérios Luminosos', curto: 'Luminosos', singular: 'luminoso', itens: [
      { titulo: 'O batismo de Jesus no Jordão.', ref: 'Mt 3,13-17', destino: 'MAT/3/13' },
      { titulo: 'As bodas de Caná.', ref: 'Jo 2,1-11', destino: 'JHN/2/1' },
      { titulo: 'O anúncio do Reino de Deus e o convite à conversão.', ref: 'Mc 1,14-15', destino: 'MRK/1/14' },
      { titulo: 'A transfiguração de Jesus.', ref: 'Lc 9,28-36', destino: 'LUK/9/28' },
      { titulo: 'A instituição da Eucaristia.', ref: 'Lc 22,14-20', destino: 'LUK/22/14' },
    ] },
    { id: 'dolorosos', nome: 'Mistérios Dolorosos', curto: 'Dolorosos', singular: 'doloroso', itens: [
      { titulo: 'A agonia de Jesus no horto.', ref: 'Lc 22,39-46', destino: 'LUK/22/39' },
      { titulo: 'A flagelação de Jesus.', ref: 'Jo 19,1', destino: 'JHN/19/1' },
      { titulo: 'A coroação de espinhos.', ref: 'Mt 27,27-31', destino: 'MAT/27/27' },
      { titulo: 'Jesus carrega a cruz até o Calvário.', ref: 'Jo 19,16-17', destino: 'JHN/19/16' },
      { titulo: 'A crucificação e morte de Jesus.', ref: 'Lc 23,33-46', destino: 'LUK/23/33' },
    ] },
    { id: 'gloriosos', nome: 'Mistérios Gloriosos', curto: 'Gloriosos', singular: 'glorioso', itens: [
      { titulo: 'A ressurreição de Jesus.', ref: 'Mt 28,1-10', destino: 'MAT/28/1' },
      { titulo: 'A ascensão de Jesus ao céu.', ref: 'At 1,6-11', destino: 'ACT/1/6' },
      { titulo: 'A vinda do Espírito Santo sobre os apóstolos.', ref: 'At 2,1-13', destino: 'ACT/2/1' },
      { titulo: 'A assunção de Maria ao céu.' },
      { titulo: 'A coroação de Maria como Rainha do céu e da terra.', ref: 'Ap 12,1', destino: 'REV/12/1' },
    ] },
  ],
};
