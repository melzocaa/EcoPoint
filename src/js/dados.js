// Dados de exemplo do EcoPoint: materiais e pontos de coleta
window.EP = window.EP || {};
const EP = window.EP;

// Ponto de partida usado para calcular as distâncias (até o visitante usar "minha localização")
EP.LOCAL_PADRAO = { lat: -23.5872, lng: -46.638 };

EP.MATERIAIS = {
  plastico: {
    nome: "Plástico",
    icone: "milk",
    curto: "Garrafas, potes",
    resumo: "Garrafas PET, embalagens, recipientes plásticos",
    descricao:
      "O plástico é um dos materiais mais versáteis do cotidiano, mas também um dos que mais permanecem no meio ambiente. Quando separado corretamente, pode ser transformado em novas embalagens, fibras têxteis e utensílios duráveis.",
    exemplos: ["Garrafas PET", "Frascos de limpeza", "Potes de alimentos", "Embalagens de shampoo", "Tampas plásticas", "Sacolas limpas"],
    preparo: ["Esvazie e enxágue as embalagens.", "Amasse as garrafas para ocupar menos espaço.", "Mantenha as tampas junto com as garrafas."],
    evitar: ["Embalagens metalizadas de salgadinho", "Fraldas e absorventes", "Plásticos sujos de gordura"],
  },
  papel: {
    nome: "Papel",
    icone: "file-text",
    curto: "Papelão, jornais",
    resumo: "Jornais, revistas, caixas de papelão, folhas",
    descricao:
      "Reciclar papel reduz o corte de árvores e economiza água e energia. O papel precisa estar seco e limpo para ser reaproveitado na fabricação de novas folhas, caixas e embalagens.",
    exemplos: ["Jornais e revistas", "Caixas de papelão", "Folhas de caderno", "Envelopes", "Caixas longa vida", "Papel de escritório"],
    preparo: ["Desmonte as caixas de papelão.", "Mantenha o papel seco, sem amassar em bolinhas.", "Retire fitas adesivas e grampos quando possível."],
    evitar: ["Papel higiênico e guardanapos usados", "Papel engordurado (caixa de pizza suja)", "Papel carbono e fotografias"],
  },
  vidro: {
    nome: "Vidro",
    icone: "wine",
    curto: "Potes, garrafas",
    resumo: "Garrafas, potes, embalagens de vidro",
    descricao:
      "O vidro pode ser reciclado infinitas vezes sem perder qualidade. Garrafas e potes voltam à indústria e viram novas embalagens, economizando areia e energia.",
    exemplos: ["Garrafas de bebida", "Potes de conserva", "Frascos de perfume", "Copos de vidro", "Vidros de molho"],
    preparo: ["Enxágue para tirar restos de alimento.", "Retire as tampas e separe por material.", "Embrulhe cacos em jornal ou caixa e identifique."],
    evitar: ["Espelhos", "Lâmpadas", "Vidro temperado e de janelas", "Louças e cerâmicas"],
  },
  metal: {
    nome: "Metal",
    icone: "recycle",
    curto: "Latas, alumínio",
    resumo: "Latinhas, latas de alimentos, embalagens metálicas",
    descricao:
      "Alumínio e aço são 100% recicláveis. Uma latinha reciclada volta às prateleiras em poucas semanas e gasta muito menos energia do que produzir metal novo.",
    exemplos: ["Latinhas de bebida", "Latas de conserva", "Tampas metálicas", "Papel-alumínio limpo", "Panelas sem cabo"],
    preparo: ["Enxágue as latas de alimentos.", "Amasse as latinhas para reduzir o volume.", "Dobre as tampas para dentro da lata."],
    evitar: ["Latas de tinta com resíduo", "Esponjas de aço", "Embalagens de aerossol cheias"],
  },
  eletronicos: {
    nome: "Eletrônicos",
    icone: "monitor-smartphone",
    curto: "Cabos, celulares",
    resumo: "Celulares, cabos, pequenos aparelhos eletrônicos",
    descricao:
      "Aparelhos eletrônicos contêm metais valiosos e substâncias tóxicas. Entregues nos pontos certos, suas peças são reaproveitadas e os componentes perigosos recebem destino seguro.",
    exemplos: ["Celulares", "Cabos e carregadores", "Fones de ouvido", "Teclados e mouses", "Controles remotos", "Pequenos eletrodomésticos"],
    preparo: ["Apague seus dados pessoais do aparelho.", "Retire pilhas e baterias removíveis.", "Junte cabos e acessórios em um saco."],
    evitar: ["Jogar no lixo comum", "Desmontar o aparelho em casa", "Aparelhos com bateria estufada sem avisar o atendente"],
  },
  pilhas: {
    nome: "Pilhas e baterias",
    icone: "battery-charging",
    curto: "Uso doméstico",
    resumo: "Pilhas usadas, baterias, baterias de pequenos dispositivos",
    descricao:
      "Pilhas e baterias possuem metais pesados que contaminam o solo e a água. Elas nunca devem ir para o lixo comum: precisam ser entregues em coletores específicos.",
    exemplos: ["Pilhas comuns e alcalinas", "Pilhas recarregáveis", "Baterias de celular", "Baterias tipo botão", "Baterias de notebook"],
    preparo: ["Guarde as pilhas usadas em um pote plástico seco.", "Cubra os polos das baterias com fita adesiva.", "Leve ao coletor assim que juntar algumas."],
    evitar: ["Jogar no lixo comum", "Queimar ou perfurar", "Misturar com pilhas vazando sem proteger"],
  },
};

// dias: 0 = domingo ... 6 = sábado | abre e fecha em horas (24h)
EP.ECOPONTOS = [
  {
    id: "vila-mariana",
    nome: "Ecoponto Vila Mariana",
    endereco: "Rua Domingos de Morais, 1840",
    bairro: "Vila Mariana",
    cidade: "São Paulo – SP, 04010-200",
    lat: -23.5895, lng: -46.6345,
    dias: [1, 2, 3, 4, 5, 6], abre: 8, fecha: 18,
    horarioDias: "Segunda a Sábado", horarioCurto: "Seg a Sáb", horarioHoras: "08:00 – 18:00",
    materiais: ["plastico", "papel", "vidro", "metal", "eletronicos", "pilhas"],
    foto: "img/ponto-1.jpg",
    sobre:
      "O Ecoponto Vila Mariana oferece estrutura completa para o descarte consciente de resíduos recicláveis secos e eletrônicos de pequeno porte. O local conta com atendimento orientativo, baias cobertas para separação segura e destinação certificada para cooperativas locais.",
    impacto: "1,2 tonelada",
  },
  {
    id: "pinheiros",
    nome: "Ponto Verde Pinheiros",
    endereco: "Rua dos Pinheiros, 870",
    bairro: "Pinheiros",
    cidade: "São Paulo – SP",
    lat: -23.5667, lng: -46.6907,
    dias: [1, 2, 3, 4, 5], abre: 9, fecha: 19,
    horarioDias: "Segunda a Sexta", horarioCurto: "Seg a Sex", horarioHoras: "09:00 – 19:00",
    materiais: ["eletronicos", "pilhas", "plastico"],
    foto: "img/ponto-2.jpg",
    sobre:
      "Ponto especializado em eletrônicos, pilhas e baterias. A equipe orienta sobre a entrega segura de aparelhos e encaminha os itens para reciclagem certificada.",
    impacto: "640 kg",
  },
  {
    id: "paulista",
    nome: "Coleta Seletiva Paulista",
    endereco: "Av. Paulista, 1578",
    bairro: "Bela Vista",
    cidade: "São Paulo – SP",
    lat: -23.5614, lng: -46.6559,
    dias: [0, 1, 2, 3, 4, 5, 6], abre: 0, fecha: 24,
    horarioDias: "Todos os dias", horarioCurto: "Todos os dias", horarioHoras: "24 horas",
    materiais: ["papel", "vidro", "metal", "plastico"],
    foto: "img/ponto-3.jpg",
    sobre:
      "Conjunto de coletores na calçada da Avenida Paulista, disponível a qualquer hora para o descarte rápido de recicláveis secos durante o trajeto do dia a dia.",
    impacto: "2,1 toneladas",
  },
  {
    id: "ibirapuera",
    nome: "Ponto Verde Ibirapuera",
    endereco: "Av. Pedro Álvares Cabral, s/n — Portão 3",
    bairro: "Ibirapuera",
    cidade: "São Paulo – SP",
    lat: -23.5874, lng: -46.6576,
    dias: [0, 1, 2, 3, 4, 5, 6], abre: 6, fecha: 20,
    horarioDias: "Todos os dias", horarioCurto: "Todos os dias", horarioHoras: "06:00 – 20:00",
    materiais: ["plastico", "vidro", "eletronicos"],
    foto: "img/ponto-4.jpg",
    sobre:
      "Estação de coleta junto ao Portão 3 do parque, pensada para quem pratica esportes ou passeia pela região e quer descartar embalagens corretamente.",
    impacto: "890 kg",
  },
  {
    id: "moema",
    nome: "Recicla Moema",
    endereco: "Alameda dos Maracatins, 1217",
    bairro: "Moema",
    cidade: "São Paulo – SP",
    lat: -23.604, lng: -46.663,
    dias: [1, 2, 3, 4, 5, 6], abre: 8, fecha: 20,
    horarioDias: "Segunda a Sábado", horarioCurto: "Seg a Sáb", horarioHoras: "08:00 – 20:00",
    materiais: ["pilhas", "eletronicos", "metal"],
    foto: "img/ponto-5.jpg",
    sobre:
      "Ponto de bairro com coletores para pilhas, pequenos eletrônicos e metais. Ideal para entregas rápidas de moradores da região de Moema.",
    impacto: "410 kg",
  },
  {
    id: "perdizes",
    nome: "Cooperativa Perdizes",
    endereco: "Rua Cardoso de Almeida, 1021",
    bairro: "Perdizes",
    cidade: "São Paulo – SP",
    lat: -23.537, lng: -46.676,
    dias: [1, 2, 3, 4, 5], abre: 8, fecha: 17,
    horarioDias: "Segunda a Sexta", horarioCurto: "Seg a Sex", horarioHoras: "08:00 – 17:00",
    materiais: ["plastico", "vidro", "papel"],
    foto: "img/ponto-6.jpg",
    sobre:
      "Cooperativa de catadores que recebe recicláveis diretamente dos moradores. Todo o material é triado no local e gera renda para as famílias cooperadas.",
    impacto: "3,4 toneladas",
  },
];
