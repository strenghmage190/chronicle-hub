export const magicData = {
    funcoes: [
        { palavra: "It", nome: "Transportar", desc: "Verbo do deslocamento entre pontos." },
        { palavra: "Or", nome: "Transmitir", desc: "Verbo da comunicação através do éter." },
        { palavra: "Ir", nome: "Atrair-Repelir", desc: "Verbo da polaridade cinética para puxar/empurrar." },
        { palavra: "En", nome: "Banir", desc: "Verbo da exclusão; expulsa o alvo para onde pertence." },
        { palavra: "Al", nome: "Alterar", desc: "Verbo da modificação superficial." },
        { palavra: "An", nome: "Restaurar", desc: "Verbo da cura e retorno ao estado original." },
        { palavra: "As", nome: "Destruir", desc: "Verbo da entropia e desconstrução." },
        { palavra: "In", nome: "Enfraquecer", desc: "Verbo da debilitação sutil." },
        { palavra: "Em", nome: "Empoderar", desc: "Verbo da fortificação." },
        { palavra: "Et", nome: "Controlar", desc: "Verbo do domínio e autoridade." },
        { palavra: "Ar", nome: "Aprisionar", desc: "Verbo da contenção." },
        { palavra: "Ev", nome: "Invocar/Criar", desc: "Verbo da manifestação." },
        { palavra: "Il", nome: "Revelar", desc: "Verbo do conhecimento absoluto." },
        { palavra: "Un", nome: "Juntar/Conectar", desc: "Verbo da união mística." },
        { palavra: "Es", nome: "Marcar", desc: "Verbo da assinatura e rastreamento." },
        { palavra: "Im", nome: "Atacar/Ferir", desc: "Verbo da intenção violenta pura." }
    ],
    objetos: [
        { palavra: "Ivi", nome: "Pessoa", desc: "Receptáculo humano senciente." },
        { palavra: "Ali", nome: "Animal", desc: "Vida irracional guiada por instinto." },
        { palavra: "Exa", nome: "Inanimado", desc: "Objeto fabricado de pequeno porte." },
        { palavra: "Omu", nome: "Construção", desc: "Estruturas arquitetônicas maciças." },
        { palavra: "Ora", nome: "Vegetação", desc: "Árvores, plantas e raízes." },
        { palavra: "Eva", nome: "Cadáver", desc: "Matéria orgânica morta." },
        { palavra: "Eli", nome: "Elemento", desc: "Matéria bruta elementar." },
        { palavra: "Ibo", nome: "Substância/Comida", desc: "Matéria orgânica consumível." },
        { palavra: "Ina", nome: "Tecnologia", desc: "Mecanismos e autômatos." },
        { palavra: "Ani", nome: "Alma", desc: "Consciência encarnada." },
        { palavra: "Pneuma", nome: "Espírito", desc: "Entidades do Mundo Espiritual." },
        { palavra: "Iro", nome: "Aura", desc: "Emanação etérica de energia vital." },
        { palavra: "Imu", nome: "Mente/Pensamento", desc: "Ideias, memória e cognição." },
        { palavra: "Una", nome: "Sentidos", desc: "Portas de percepção." },
        { palavra: "Era", nome: "Terreno/Lugar", desc: "Área geográfica delimitada." },
        { palavra: "Ayu", nome: "Clima", desc: "Chuva, vento e pressão do ar." },
        { palavra: "Azi", nome: "Informação", desc: "Segredos, códigos e linguagens." },
        { palavra: "Ala", nome: "Abstrato", desc: "Conceitos sem forma." },
        { palavra: "Hem", nome: "Sangue", desc: "Fluido vital e herança genética." }
    ],
    caracteristicas: {
        "Elementais": [
            { nome: "Fogo", palavra: "Ig", desc: "Calor, combustão e fúria.", die: "d10" },
            { nome: "Água", palavra: "Quan", desc: "Fluidez, adaptabilidade e ciclo.", die: "d8" },
            { nome: "Ar", palavra: "Aer", desc: "Vento, som e atmosfera.", die: "d10" },
            { nome: "Terra", palavra: "Mun", desc: "Estabilidade e peso.", die: "d10" },
            { nome: "Pedra", palavra: "Roc", desc: "Dureza da rocha.", die: "d10" },
            { nome: "Elétrico", palavra: "Triz", desc: "Eletricidade e choque.", die: "d10" },
            { nome: "Ácido/Corrosão", palavra: "Dum", desc: "Dissolução de matéria.", die: "d8" }
        ],
        "Essência e Psique": [
            { nome: "Luz", palavra: "Lum", desc: "Iluminação, verdade e ordem.", die: "d8" },
            { nome: "Escuridão", palavra: "Ten", desc: "Sombras, ocultamento e silêncio.", die: "d8" },
            { nome: "Corpo", palavra: "Phys", desc: "Biologia e vitalidade.", die: "d8" },
            { nome: "Mente", palavra: "Imu", desc: "Pensamento e percepção.", die: "d8" },
            { nome: "Emoção", palavra: "Bhas-", desc: "Paixão crua e impulso.", die: "d8" },
            { nome: "Loucura", palavra: "Mok", desc: "Ruptura perceptiva.", die: "d8" }
        ],
        "Atributos e Sentidos": [
            { nome: "Força", palavra: "Vib", desc: "Poder físico bruto.", die: "d10" },
            { nome: "Velocidade", palavra: "Ast", desc: "Aceleração rápida.", die: "d10" },
            { nome: "Movimento", palavra: "Tum", desc: "Energia cinética em si.", die: "d8" },
            { nome: "Visão", palavra: "Ocul", desc: "Percepção visual.", die: "d8" },
            { nome: "Som", palavra: "Mul", desc: "Vibrações sonoras.", die: "d8" },
            { nome: "Cheiro", palavra: "Kar", desc: "Olfato e odores.", die: "d6" },
            { nome: "Paladar", palavra: "Gus", desc: "Sabor e análise gustativa.", die: "d6" },
            { nome: "Sono", palavra: "Cysg", desc: "Inconsciência e dormência.", die: "d8" },
            { nome: "Idioma", palavra: "Hin", desc: "Linguagem e tradução.", die: "d6" }
        ],
        "Ofício e Guerra": [
            { nome: "Tecido", palavra: "Tuni", desc: "Materiais maleáveis.", die: "d6" },
            { nome: "Armas", palavra: "Impe", desc: "Essência de arma forjada.", die: "d10" },
            { nome: "Munição", palavra: "Sag", desc: "Projéteis e disparos.", die: "d10" }
        ]
    },
    complementos: [
        { nome: "Maior", palavra: "Mor", desc: "Aumenta a magnitude do efeito." },
        { nome: "Menor", palavra: "Min", desc: "Reduz escala para precisão e sigilo." },
        { nome: "Parede", palavra: "Sar", desc: "Geometria em barreira linear." },
        { nome: "Círculo/Esfera", palavra: "San", desc: "Geometria em aura ou cúpula." },
        { nome: "Objeto", palavra: "Sin", desc: "Condensa magia em item físico temporário." },
        { nome: "Variação", palavra: "Ada", desc: "Ajuste fino de uma Característica." },
        { nome: "Derivação", palavra: "Mut", desc: "Imbui Objeto com qualidade de Característica." },
        { nome: "Negação", palavra: "No", desc: "Inverte o conceito de uma Partícula." },
        { nome: "Adição", palavra: "Ag", desc: "Conecta características em efeito híbrido." },
        { nome: "Inerte", palavra: "Itam", desc: "Atraso condicional por gatilho." }
    ],
    criadores: [
        { nome: "Variação", palavra: "Ada", desc: "Classificação legada; hoje é Complemento.", exemplos: ["Al Eli Quan Ada"] },
        { nome: "Negação", palavra: "No", desc: "Classificação legada; hoje é Complemento.", exemplos: ["Ev Eli Lum No"] },
        { nome: "Adição", palavra: "Ag", desc: "Classificação legada; hoje é Complemento.", exemplos: ["Im Eli Ig Ag Mun"] },
        { nome: "Derivação", palavra: "Mut", desc: "Classificação legada; hoje é Complemento.", exemplos: ["Em Exa Mun Mut"] }
    ]
};
