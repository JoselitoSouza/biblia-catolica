/* Exame de consciência pelos dez mandamentos, como preparação para a confissão.
   As perguntas são um roteiro breve escrito para este aplicativo; não substituem a orientação do confessor.
   As marcações da pessoa ficam apenas no aparelho (nunca são enviadas à conta). */
window.EXAME = {
  preparacao: `
> Procure um lugar tranquilo e coloque-se na presença de Deus. Ele conhece você e espera por você com misericórdia.

Senhor, vós me conheceis por inteiro. Enviai o vosso Espírito Santo para que eu veja com clareza os meus pecados, me arrependa de coração e os confesse com sinceridade. Dai-me a graça de confiar na vossa misericórdia, que é maior do que as minhas faltas. Amém.

> Em cada mandamento, leia as perguntas com calma e marque o que você precisa levar à confissão. No final, o aplicativo reúne o que foi marcado.`,
  confissao: `
- Faça o sinal da cruz e diga há quanto tempo foi a sua última confissão.
- Diga os seus pecados com simplicidade, começando pelos mais graves. Não é preciso contar detalhes.
- Ouça o conselho do padre e a penitência que ele indicar.
- Reze o ato de contrição quando ele pedir.
- Receba a absolvição e, depois, cumpra a penitência.

> Se não souber como fazer, diga isso ao padre: ele ajuda.`,
  mandamentos: [
    { titulo: 'Amar a Deus sobre todas as coisas', perguntas: [
      'Deixei de rezar por muito tempo ou rezei só por obrigação, sem atenção?',
      'Coloquei dinheiro, trabalho, prazer ou outra pessoa no lugar de Deus?',
      'Duvidei da fé de propósito ou a neguei por vergonha do que os outros pensariam?',
      'Desesperei da misericórdia de Deus ou abusei dela, pecando por contar com o perdão?',
      'Procurei horóscopo, cartomante, simpatias, espiritismo ou outras superstições?',
      'Recebi a comunhão em pecado grave, sem ter me confessado antes?',
    ] },
    { titulo: 'Não tomar seu santo nome em vão', perguntas: [
      'Usei o nome de Deus, de Nossa Senhora ou dos santos sem respeito, em piadas ou por raiva?',
      'Blasfemei ou falei contra Deus e contra as coisas santas?',
      'Jurei em falso ou jurei sem necessidade?',
      'Fiz uma promessa a Deus e deixei de cumprir?',
    ] },
    { titulo: 'Guardar domingos e festas de guarda', perguntas: [
      'Faltei à Missa aos domingos ou nos dias santos por preguiça ou sem motivo sério?',
      'Cheguei muito atrasado ou participei da Missa distraído por culpa minha?',
      'Trabalhei sem necessidade ou obriguei outros a trabalhar no domingo, sem deixar tempo para Deus, para a família e para o descanso?',
      'Deixei de me confessar ao menos uma vez por ano e de comungar na Páscoa?',
      'Deixei de fazer jejum e abstinência nos dias pedidos pela Igreja?',
    ] },
    { titulo: 'Honrar pai e mãe', perguntas: [
      'Desrespeitei, desobedeci ou tratei com dureza meus pais ou quem cuidou de mim?',
      'Abandonei meus pais na velhice, na doença ou na necessidade?',
      'Deixei de dar atenção, carinho e tempo ao meu cônjuge e aos meus filhos?',
      'Descuidei da educação cristã dos meus filhos ou dei mau exemplo a eles?',
      'Alimentei brigas, mágoas ou divisões na família?',
      'Desrespeitei professores, superiores ou autoridades legítimas?',
    ] },
    { titulo: 'Não matar', perguntas: [
      'Guardei ódio, rancor ou desejo de vingança? Recusei perdoar alguém?',
      'Agredi alguém com violência, palavras duras, humilhações ou desprezo?',
      'Pratiquei, aconselhei ou ajudei a fazer um aborto?',
      'Coloquei em risco a minha vida ou a de outros, por exemplo dirigindo com imprudência ou depois de beber?',
      'Prejudiquei a saúde com excesso de bebida, com drogas ou com outros abusos?',
      'Levei alguém a pecar com meu conselho ou com meu mau exemplo?',
      'Fui indiferente ao sofrimento dos pobres, dos doentes e de quem precisava de mim?',
    ] },
    { titulo: 'Não pecar contra a castidade', perguntas: [
      'Alimentei de propósito pensamentos e desejos impuros?',
      'Vi pornografia ou procurei conteúdos, conversas e ambientes que me levam a pecar?',
      'Pratiquei atos impuros sozinho ou com outra pessoa?',
      'Tive relações sexuais fora do casamento?',
      'Fui infiel ao meu cônjuge, ou ao meu namoro ou noivado?',
      'Tratei outra pessoa como objeto, com olhares, palavras ou atitudes?',
    ] },
    { titulo: 'Não furtar', perguntas: [
      'Peguei ou fiquei com algo que não era meu? Devolvi ou reparei o prejuízo?',
      'Enganei alguém em negócios, cobrei mais do que o justo ou fiquei devendo sem pagar?',
      'Fui desonesto no trabalho, perdendo tempo de propósito ou usando para mim o que é da empresa?',
      'Paguei salário injusto ou explorei quem trabalha para mim?',
      'Soneguei impostos, paguei ou aceitei propina, ou tirei vantagem de forma desonesta?',
      'Estraguei por descuido o que é dos outros ou o que é de todos?',
      'Gastei de forma irresponsável ou deixei de partilhar com quem passa necessidade?',
    ] },
    { titulo: 'Não levantar falso testemunho', perguntas: [
      'Menti? Minha mentira prejudicou alguém?',
      'Falei mal dos outros, revelando sem necessidade os seus defeitos e erros?',
      'Inventei ou espalhei calúnias, boatos ou notícias falsas, também na internet?',
      'Julguei alguém sem conhecer os fatos?',
      'Revelei um segredo que me foi confiado?',
      'Deixei de reparar o mal que causei à boa fama de alguém?',
    ] },
    { titulo: 'Não desejar a mulher do próximo', perguntas: [
      'Desejei de propósito uma pessoa casada ou comprometida, ou alguém que não é meu cônjuge?',
      'Alimentei fantasias, conversas ou amizades que colocam em risco a minha fidelidade?',
      'Descuidei da pureza do olhar e do coração no que vejo, leio e escuto?',
      'Deixei de evitar ocasiões que eu sabia que me levariam a pecar?',
    ] },
    { titulo: 'Não cobiçar as coisas alheias', perguntas: [
      'Tive inveja dos bens, do sucesso ou das qualidades de alguém?',
      'Fiquei triste com o bem dos outros ou alegre com o mal deles?',
      'Vivo apegado ao dinheiro e às coisas, querendo sempre mais?',
      'Reclamo com frequência do que tenho, sem agradecer a Deus?',
      'Deixei a ambição passar por cima da família, da honestidade ou da fé?',
    ] },
  ],
};
