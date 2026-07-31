import type { SiteContent } from "./types";

/**
 * Conteúdo em Português (PT-BR).
 * Fonte da verdade para o fallback: qualquer campo ausente em outro
 * idioma cai para o valor definido aqui.
 */
export const pt: SiteContent = {
  meta: {
    home: {
      title: "Miguel — Arquivo pessoal",
      description:
        "Site pessoal do Miguel — projetos criativos, música, jogos e vida cotidiana. Um sistema operacional reconstruído a partir do ano 2000.",
      ogTitle: "Miguel — Arquivo pessoal",
      ogDescription:
        "Site pessoal do Miguel — projetos criativos, música, jogos e vida cotidiana. Um sistema operacional reconstruído a partir do ano 2000.",
    },
    projects: {
      title: "Projetos — Miguel",
      description:
        "Um Explorador de Arquivos de projetos com estética Windows XP reinterpretada em Glassmorphism moderno.",
      ogTitle: "Projetos — Miguel",
      ogDescription:
        "Um Explorador de Arquivos de projetos com estética Windows XP reinterpretada em Glassmorphism moderno.",
    },
    profile: {
      title: "Perfil — Miguel",
      description:
        "Perfis do Miguel pela internet — cada rede social apresentada como uma janela independente com estética Glass Premium.",
      ogTitle: "Perfil — Miguel",
      ogDescription:
        "Perfis do Miguel pela internet — cada rede social apresentada como uma janela independente com estética Glass Premium.",
    },
    contact: {
      title: "Contato — Miguel",
      description: "Fale comigo — envie uma mensagem ou baixe o currículo.",
      ogTitle: "Contato — Miguel",
      ogDescription:
        "Fale comigo — envie uma mensagem sobre trabalho ou colaboração, ou baixe o currículo do Miguel.",
    },

  },

  nav: {
    home: "INÍCIO",
    projects: "PROJETOS",
    sites: "SITES",
    contact: "CONTATO",
    profile: "PERFIL",
  },

  sidebar: {
    tagline: "Arquivo pessoal e projetos criativos.",
    navigation: "Navegação",
  },

  hero: {
    title: "Miguel Rodrigues",
    tagline: "Um sistema operacional reconstruído a partir do ano 2000.",
    subline:
      "Arquivo pessoal · Projetos criativos · Música · Jogos · Vida diária.",
    locationLabel: "Localização",
    locationValue: "Brasil",
    system: "Sistema",
    scroll: "Rolar ↓",
  },

  home: {
    blocks: [
      {
        section: "01 · Introdução",
        title: "Olá...",
        paragraphs: [
          "Meu nome é Miguel.",
          "Tenho uma enorme paixão por criar projetos pessoais originais.",
          "Sempre gostei de criar coisas diferentes e colocar minhas ideias na internet.",
        ],
      },
      {
        section: "02 · Sobre mim",
        title: "Quem sou eu?",
        paragraphs: [
          "Não assisto muitos filmes ou séries, mas sempre aceito recomendações.",
          "Uma das minhas maiores paixões é música. Ouço praticamente todos os gêneros imagináveis.",
          "Se você conhece um artista, álbum ou música que ama, me recomende. Adoro descobrir sons novos.",
        ],
      },
      {
        section: "03 · Comunidade",
        title: "Comunidades",
        paragraphs: [
          "Sempre gostei de participar de comunidades.",
          "Gosto de trabalhar com outras pessoas, conhecer gente nova e construir ideias em conjunto.",
          "A internet sempre foi um lugar onde fiz grandes amizades.",
        ],
      },
      {
        section: "04 · Sobre este site",
        title: "Este Site",
        paragraphs: [
          "Este site existe como um pequeno arquivo pessoal.",
          "Aqui compartilho projetos, interesses, meu dia a dia e algumas curiosidades.",
          "Também serve como uma espécie de diário digital.",
          "Se quiser saber mais sobre mim, meus perfis estão disponíveis na aba Perfil.",
        ],
      },
      {
        section: "05 · Antes de me seguir",
        title: "Antes de me seguir...",
        paragraphs: [
          "Sou do Brasil.",
          "Sempre tento ser amigável. É muito bom ter você aqui.",
          "Se quiser conhecer mais sobre mim, confira meus perfis na aba Perfil.",
        ],
      },
      {
        section: "06 · Hobbies",
        title: "Hobbies",
        paragraphs: [
          "Ouço música praticamente todos os dias. Gosto de videogames.",
          "Crio projetos pessoais. Gosto de design, interfaces e computadores antigos.",
          "Tecnologia e internet. Sempre estou aprendendo alguma coisa nova.",
        ],
      },
      {
        section: "07 · Trabalho",
        title: "Trabalho atual",
        paragraphs: [
          "Atualmente participo de diversos projetos envolvendo criadores de conteúdo.",
          "Também ajudo em projetos criativos voltados para entretenimento.",
          "Meu foco é criar experiências interessantes para comunidades e aproximar pessoas pela internet.",
        ],
      },
    ],
  },

  projects: {
    section: "Projetos",
    title: "Projetos.",
    open: "ABRIR",
    windowTitle: "projetos.exe — Explorador",
    menu: {
      file: "Arquivo",
      edit: "Editar",
      view: "Exibir",
      favorites: "Favoritos",
    },
    address: {
      label: "Endereço:",
      value: "C:\\Miguel\\Projetos",
    },
    loading: "Carregando pastas…",
    empty: "Nenhum projeto ainda.",
    statusLocation: "Meu Computador",
    itemOne: "item",
    itemMany: "itens",
    objectOne: "objeto",
    objectMany: "objetos",
    dateCurrent: "Atual",
    sections: {
      description: "Descrição",
      tech: "Tecnologias",
      tools: "Ferramentas",
      links: "Links",
      notes: "Observações",
    },
    linkOpen: "Abrir",
    closeAria: "Fechar",
    folders: {
      uncategorized: "Sem categoria",
      back: "Voltar",
      emptyFolder: "Nenhum projeto nesta pasta.",
      projectOne: "projeto",
      projectMany: "projetos",
    },
  },

  sites: {
    title: "Sites.",
    empty: "Nenhum site publicado ainda.",
  },

  profile: {

    section: "Perfil",
    title: "Perfis.",
    visit: "VISITAR PERFIL",
    ready: "Pronto",
    connected: "Conectado · 100%",
    windowTitle: "profiles.exe — Miguel",
    menu: { file: "Arquivo", view: "Exibir", order: "Ordenar" },
    loading: "Carregando perfis…",
    empty: {
      prefix: "Nenhuma rede social cadastrada. Adicione pelo painel",
      path: "/miguel/social",
    },
    itemOne: "item",
    itemMany: "itens",
  },

  contact: {
    section: "Contato",
    title: "Fale comigo.",
    intro: "",
    helperText: "",
    resume: {
      title: "curriculo.exe",
      preview: "Prévia do currículo",
      download: "Baixar Currículo (PDF)",
      hint: "",
    },
    form: {
      title: "novo_email.exe",
      to: "Para:",
      name: "Nome",
      email: "E-mail",
      company: "Empresa",
      phone: "Número de telefone",
      topic: "Tópico",
      subject: "Assunto",
      subjectPlaceholder: "Selecione um assunto",
      subjectOptions: {
        hire: "Me contratar",
        commercial: "Comercial",
        website: "Website",
        collab: "Colaboração",
        contractual: "Contratual",
        other: "Outro",
      },
      message: "Mensagem",
      messagePlaceholder: "Escreva sua mensagem aqui...",
      send: "Enviar mensagem",
      sending: "Enviando...",
      success: "Mensagem enviada com sucesso.",
      error: "Não foi possível enviar. Tente novamente.",
      required: "obrigatório",
      optional: "opcional",
    },
    links: [
      { id: "resume", label: "Currículo", value: "", url: "", helper: "Baixe meu currículo em PDF" },
      { id: "linkedin", label: "LinkedIn", value: "", url: "", helper: "Meu perfil no LinkedIn" },
    ],
    linksTitle: "links.exe",
  },

  footer: {
    smallText: "",
  },

  globals: {
    player: {
      title: "Tocando agora",
      cover: "Capa do Álbum",
      play: "Reproduzir",
      pause: "Pausar",
      stop: "Parar",
      prev: "Anterior",
      next: "Próxima",
      volume: "Volume",
      progress: "Progresso",
      caption:
        "As músicas listadas aqui fazem parte das minhas favoritas/salvas no Spotify. Clique em uma capa para ouvir por lá.",
    },
  },
};
