// Guia prático dos sacramentos: como se preparar e como acontece cada celebração.
// Blocos: { t: título, passos: [[nome, texto]] } ou { t, lista: [...] } ou { t, falas: [[quem, texto]] } ou { t, texto }.
// Exigências (documentos, cursos, idades) variam de diocese para diocese: o guia lembra de confirmar na paróquia.
window.SACRAMENTOS = [
  { id: 'confissao', nome: 'Confissão', sub: 'Penitência ou Reconciliação', cat: 'penitencia',
    intro: 'Na Confissão, Deus perdoa os pecados cometidos depois do Batismo e nos reconcilia com Ele e com a Igreja. Não é preciso ter medo: o padre está ali em nome de Cristo, para acolher e perdoar, e nunca pode contar a ninguém o que ouviu.',
    blocos: [
      { t: 'Antes: prepare-se', passos: [
        ['Reze', 'Peça ao Espírito Santo luz para reconhecer os seus pecados e coragem para confessá-los.'],
        ['Faça o exame de consciência', 'Lembre-se do que fez de errado desde a última confissão: pensamentos, palavras, atos e omissões. Os Dez Mandamentos ajudam. Se quiser, anote para não esquecer.'],
        ['Arrependa-se', 'Mais importante do que a lista é o coração: o arrependimento sincero, por ter ofendido a Deus, e o propósito de não pecar mais.'],
      ] },
      { t: 'Na hora: passo a passo', passos: [
        ['Cumprimente e faça o sinal da cruz', 'O padre pode começar com uma saudação ou uma leitura breve da Bíblia.'],
        ['Diga há quanto tempo foi a última confissão', 'Por exemplo: “Faz seis meses que me confessei.” Se for a primeira vez, ou depois de muitos anos, diga isso também: o padre vai ajudar.'],
        ['Confesse os seus pecados', 'Com simplicidade e sem rodeios. Os pecados graves precisam ser ditos com a espécie e, quanto possível, o número de vezes. Não é preciso contar detalhes desnecessários nem falar de outras pessoas.'],
        ['Termine a acusação', 'Por exemplo: “Peço perdão por estes e por todos os pecados de que não me lembro.”'],
        ['Ouça o conselho e a penitência', 'O padre pode dar uma orientação e indicará uma penitência: uma oração, uma leitura ou uma boa obra.'],
        ['Reze o ato de contrição', 'Manifeste o arrependimento com o ato de contrição, de cor ou lendo.'],
        ['Receba a absolvição', 'O padre estende a mão e diz as palavras da absolvição. Responda “Amém”.'],
        ['Despeça-se', 'O padre pode dizer: “Dai graças ao Senhor, porque ele é bom.” Responda: “Porque é eterna a sua misericórdia.”'],
      ] },
      { t: 'As palavras da absolvição', falas: [
        ['P', 'Deus, Pai de misericórdia, que, pela morte e ressurreição de seu Filho, reconciliou o mundo consigo e enviou o Espírito Santo para remissão dos pecados, te conceda, pelo ministério da Igreja, o perdão e a paz. E eu te absolvo dos teus pecados, em nome do Pai e do Filho e do Espírito Santo.'],
        ['T', 'Amém.'],
      ] },
      { t: 'Depois', lista: [
        'Cumpra a penitência o quanto antes.',
        'Agradeça a Deus pelo perdão recebido.',
        'Se lembrar depois de um pecado grave que esqueceu sem querer, ele já foi perdoado; basta dizê-lo na próxima confissão.',
        'Volte a se confessar com frequência: não só quando há pecado grave. A confissão regular ajuda a crescer na vida cristã.',
      ] },
      { t: 'Bom saber', lista: [
        'É preciso confessar-se ao menos uma vez por ano e sempre antes de comungar, se houver pecado grave.',
        'Pode-se confessar atrás da grade (sem ser visto) ou frente a frente com o padre.',
        'Os horários de confissão costumam estar nos avisos da paróquia; também se pode marcar com o padre.',
      ] },
    ],
    links: [['Exame de consciência', '#/exame'], ['Ato de contrição', '#/oracoes/ato-de-contricao']] },
  { id: 'batismo', nome: 'Batismo', sub: 'A porta da vida cristã', cat: 'batismo',
    intro: 'O Batismo nos faz filhos de Deus, membros da Igreja e apaga o pecado original. Pode ser recebido por crianças, a pedido dos pais, e por jovens e adultos, depois de uma preparação chamada catecumenato.',
    blocos: [
      { t: 'Como pedir o Batismo de uma criança', passos: [
        ['Procure a paróquia', 'Vá à secretaria da paróquia onde a família mora com antecedência. Ali informam as datas, os documentos e o curso de preparação.'],
        ['Escolha os padrinhos', 'Os padrinhos ajudam os pais a educar a criança na fé. Pode ser um padrinho, uma madrinha ou ambos.'],
        ['Faça a preparação', 'Pais e padrinhos costumam participar de um encontro ou curso de preparação para o Batismo.'],
        ['Leve os documentos', 'Em geral, a certidão de nascimento da criança e documentos dos pais e padrinhos. A lista exata depende da paróquia.'],
      ] },
      { t: 'Quem pode ser padrinho ou madrinha', lista: [
        'Ser católico, já ter recebido o Batismo, a Crisma e a Eucaristia e levar uma vida coerente com a fé.',
        'Ter, normalmente, ao menos 16 anos.',
        'Não ser o pai ou a mãe da criança.',
        'Se for casado, muitas paróquias pedem que seja casado na Igreja.',
      ] },
      { t: 'Como é a celebração', passos: [
        ['Acolhida', 'Os pais dizem o nome da criança e pedem o Batismo. O padre, os pais e os padrinhos traçam o sinal da cruz na fronte da criança.'],
        ['Palavra de Deus', 'Leitura da Bíblia, homilia e preces.'],
        ['Renúncia e profissão de fé', 'Pais e padrinhos renunciam ao mal e professam a fé da Igreja, na qual a criança é batizada.'],
        ['O Batismo', 'O padre derrama água sobre a cabeça da criança (ou a mergulha) dizendo: “Eu te batizo em nome do Pai e do Filho e do Espírito Santo.”'],
        ['Ritos que explicam o Batismo', 'Unção com o santo crisma, a veste branca (vida nova em Cristo) e a vela acesa no círio pascal (a luz de Cristo).'],
      ] },
      { t: 'Bom saber', lista: [
        'Em perigo de morte, qualquer pessoa pode batizar: basta derramar água na cabeça dizendo as palavras do Batismo, com a intenção de fazer o que a Igreja faz. Depois, avise a paróquia.',
        'Adultos que desejam o Batismo devem procurar a paróquia para a catequese de iniciação cristã; recebem juntos o Batismo, a Crisma e a Eucaristia.',
      ] },
    ],
    links: [] },
  { id: 'eucaristia', nome: 'Eucaristia', sub: 'Primeira Comunhão e comunhão na missa', cat: 'eucaristia',
    intro: 'Na Eucaristia recebemos o próprio Jesus, presente no pão e no vinho consagrados. A Primeira Comunhão é preparada na catequese; depois, podemos comungar em cada missa, estando bem preparados.',
    blocos: [
      { t: 'A Primeira Eucaristia', passos: [
        ['Inscrição na catequese', 'As crianças costumam começar a catequese por volta dos 7 a 9 anos. Procure a paróquia para a inscrição; adultos também podem se preparar.'],
        ['Preparação', 'A catequese dura normalmente um ou dois anos e inclui conhecer Jesus, rezar e participar da missa.'],
        ['Primeira Confissão', 'Antes da Primeira Comunhão, a criança faz a sua primeira confissão.'],
      ] },
      { t: 'Como se preparar para comungar', lista: [
        'Estar em estado de graça: quem tem consciência de pecado grave deve confessar-se antes.',
        'Guardar o jejum de uma hora antes da comunhão (água e remédios não quebram o jejum; doentes e idosos estão dispensados).',
        'Participar da missa com atenção e fé, preparando o coração.',
      ] },
      { t: 'Como receber a comunhão', passos: [
        ['Na fila', 'Aproxime-se com respeito. Antes de receber, faça um gesto de reverência, como uma inclinação de cabeça.'],
        ['O diálogo', 'O ministro mostra a hóstia e diz “O Corpo de Cristo”. Responda “Amém”, que quer dizer “sim, eu creio”.'],
        ['Na boca ou na mão', 'Na boca: abra a boca e estenda um pouco a língua. Na mão: ponha a mão esquerda sobre a direita, receba a hóstia e leve-a à boca ali mesmo, diante do ministro.'],
        ['Ação de graças', 'Volte ao lugar e converse com Jesus em silêncio.'],
      ] },
      { t: 'Bom saber', lista: [
        'Quem não pode comungar participa da missa do mesmo jeito e pode fazer a comunhão espiritual.',
        'Também se pode ir à fila para receber uma bênção, cruzando os braços sobre o peito, onde a paróquia tem esse costume.',
      ] },
    ],
    links: [['Comunhão espiritual', '#/oracoes/comunhao-espiritual'], ['Guia da Missa', '#/missa']] },
  { id: 'crisma', nome: 'Crisma', sub: 'Confirmação', cat: 'crisma',
    intro: 'A Crisma completa o Batismo: o Espírito Santo nos fortalece para viver e testemunhar a fé. Normalmente é recebida na adolescência, depois de uma catequese própria, mas adultos também podem ser crismados.',
    blocos: [
      { t: 'Como se preparar', passos: [
        ['Inscreva-se na catequese de Crisma', 'Procure a paróquia. A idade mínima e a duração da preparação variam; muitas paróquias recebem a partir dos 14 ou 15 anos.'],
        ['Participe da preparação', 'Encontros de formação, missa aos domingos e, muitas vezes, atividades de serviço na comunidade.'],
        ['Escolha o padrinho ou a madrinha', 'Valem os mesmos critérios do Batismo; é bom que seja o próprio padrinho de Batismo.'],
        ['Confesse-se antes', 'É preciso estar em estado de graça para receber a Crisma.'],
      ] },
      { t: 'Como é a celebração', passos: [
        ['Renovação das promessas do Batismo', 'O crismando renuncia ao mal e professa a fé.'],
        ['Imposição das mãos', 'O bispo estende as mãos sobre os crismandos e pede o dom do Espírito Santo.'],
        ['Unção com o crisma', 'O padrinho põe a mão direita no ombro do afilhado. O bispo unge a fronte e diz: “Recebe, por este sinal, o Espírito Santo, o Dom de Deus.” Responde-se “Amém”.'],
        ['Saudação da paz', 'O bispo diz: “A paz esteja contigo.” Responde-se: “E contigo também.”'],
      ] },
    ],
    links: [] },
  { id: 'uncao', nome: 'Unção dos Enfermos', sub: 'Para doentes graves e idosos', cat: 'uncao',
    intro: 'A Unção dos Enfermos dá força, paz e coragem a quem está gravemente doente ou fragilizado pela idade, e une o sofrimento à Paixão de Cristo. Não é só para a hora da morte: é melhor chamar o padre cedo.',
    blocos: [
      { t: 'Quando pedir', lista: [
        'Quando alguém começa a estar em perigo por doença grave ou pela velhice.',
        'Antes de uma cirurgia de risco.',
        'Se a doença se agravar ou surgir outra, o sacramento pode ser recebido de novo.',
      ] },
      { t: 'Como chamar o padre', passos: [
        ['Ligue para a paróquia', 'Explique a situação e o endereço; em hospitais, há também capelães.'],
        ['Prepare o ambiente em casa', 'Se possível, uma mesinha com toalha branca, um crucifixo, uma vela e um copo de água.'],
        ['Prepare o doente', 'Se ele puder, o padre também ouvirá a sua confissão e poderá levar a comunhão.'],
      ] },
      { t: 'Como acontece', passos: [
        ['Oração e Palavra', 'O padre reza com o doente e a família e pode ler um trecho da Bíblia.'],
        ['Imposição das mãos', 'Em silêncio, o padre impõe as mãos sobre a cabeça do doente.'],
        ['Unção', 'Unge a fronte e as mãos com o óleo dos enfermos, dizendo uma oração pela saúde e pela salvação.'],
      ] },
    ],
    links: [] },
  { id: 'matrimonio', nome: 'Matrimônio', sub: 'O casamento na Igreja', cat: 'matrimonio',
    intro: 'No Matrimônio, um homem e uma mulher se unem para toda a vida diante de Deus. Os próprios noivos são os ministros do sacramento, ao trocarem o consentimento diante do padre ou diácono e das testemunhas.',
    blocos: [
      { t: 'Como se preparar', passos: [
        ['Procure a paróquia com antecedência', 'O ideal é ao menos seis meses a um ano antes, para marcar a data e iniciar o processo.'],
        ['Curso de noivos', 'A maioria das paróquias pede um curso ou encontro de preparação para o matrimônio.'],
        ['Documentos', 'Em geral: certidões de Batismo recentes dos noivos (com anotações), documentos pessoais e certidão civil. A paróquia faz a habilitação matrimonial, uma entrevista com os noivos.'],
        ['Confissão', 'É recomendado confessar-se antes do casamento.'],
      ] },
      { t: 'Como é a celebração', passos: [
        ['Liturgia da Palavra', 'Leituras sobre o amor e a aliança, que os noivos podem escolher.'],
        ['Diálogo antes do consentimento', 'O padre pergunta se vêm de livre vontade, se prometem fidelidade e se acolherão os filhos.'],
        ['Consentimento', 'Os noivos dizem um ao outro: “Eu, N., te recebo, N., por minha esposa (meu esposo) e te prometo ser fiel, amar-te e respeitar-te, na alegria e na tristeza, na saúde e na doença, todos os dias da nossa vida.”'],
        ['Bênção e troca das alianças', 'As alianças são abençoadas e trocadas como sinal de amor e fidelidade.'],
        ['Bênção nupcial', 'O padre reza uma bênção especial sobre os esposos.'],
      ] },
    ],
    links: [] },
  { id: 'ordem', nome: 'Ordem', sub: 'Diáconos, padres e bispos', cat: 'ordem',
    intro: 'Pelo sacramento da Ordem, homens chamados por Deus são consagrados para servir a Igreja como diáconos, padres ou bispos. Tudo começa com o discernimento da vocação.',
    blocos: [
      { t: 'Se você sente o chamado', passos: [
        ['Reze e converse', 'Fale com o seu pároco ou com um padre de confiança sobre o que sente.'],
        ['Procure o serviço vocacional', 'As dioceses e congregações religiosas têm encontros vocacionais para ajudar no discernimento.'],
        ['Formação', 'Quem é admitido faz a formação no seminário, com estudos de filosofia e teologia e vida comunitária.'],
      ] },
      { t: 'Bom saber', lista: [
        'O diaconato permanente pode ser recebido também por homens casados, depois de uma formação própria.',
        'Rezar pelas vocações é tarefa de toda a comunidade.',
      ] },
    ],
    links: [] },
];
