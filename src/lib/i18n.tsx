import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

export type Locale = "pt" | "en";

type Dict = Record<string, string>;

const pt: Dict = {
  "nav.home": "INÍCIO",
  "nav.projects": "PROJETOS",
  "nav.contact": "CONTATO",
  "nav.profile": "PERFIL",

  "sidebar.tagline": "Arquivo pessoal e projetos criativos.",
  "sidebar.navigation": "Navegação",

  "hero.tagline": "Um sistema operacional reconstruído a partir do ano 2000.",
  "hero.subline": "Arquivo pessoal · Projetos criativos · Música · Jogos · Vida diária.",
  "hero.location": "Localização",
  "hero.locationValue": "Brasil",
  "hero.system": "Sistema",
  "hero.scroll": "Rolar ↓",

  "home.s01.section": "01 · Introdução",
  "home.s01.title": "Olá...",
  "home.s01.p1": "Meu nome é Miguel.",
  "home.s01.p2": "Tenho uma enorme paixão por criar projetos pessoais originais.",
  "home.s01.p3": "Sempre gostei de criar coisas diferentes e colocar minhas ideias na internet.",

  "home.s02.section": "02 · Sobre mim",
  "home.s02.title": "Quem sou eu?",
  "home.s02.p1": "Não assisto muitos filmes ou séries, mas sempre aceito recomendações.",
  "home.s02.p2": "Uma das minhas maiores paixões é música. Ouço praticamente todos os gêneros imagináveis.",
  "home.s02.p3": "Se você conhece um artista, álbum ou música que ama, me recomende. Adoro descobrir sons novos.",

  "home.s03.section": "03 · Comunidade",
  "home.s03.title": "Comunidades",
  "home.s03.p1": "Sempre gostei de participar de comunidades.",
  "home.s03.p2": "Gosto de trabalhar com outras pessoas, conhecer gente nova e construir ideias em conjunto.",
  "home.s03.p3": "A internet sempre foi um lugar onde fiz grandes amizades.",

  "home.s04.section": "04 · Sobre este site",
  "home.s04.title": "Este Site",
  "home.s04.p1": "Este site existe como um pequeno arquivo pessoal.",
  "home.s04.p2": "Aqui compartilho projetos, interesses, meu dia a dia e algumas curiosidades.",
  "home.s04.p3": "Também serve como uma espécie de diário digital.",
  "home.s04.p4": "Se quiser saber mais sobre mim, meus perfis estão disponíveis na aba Perfil.",

  "home.s05.section": "05 · Antes de me seguir",
  "home.s05.title": "Antes de me seguir...",
  "home.s05.p1": "Sou do Brasil.",
  "home.s05.p2": "Sempre tento ser amigável. É muito bom ter você aqui.",
  "home.s05.p3": "Se quiser conhecer mais sobre mim, confira meus perfis na aba Perfil.",

  "home.s06.section": "06 · Hobbies",
  "home.s06.title": "Hobbies",
  "home.s06.p1": "Ouço música praticamente todos os dias. Gosto de videogames.",
  "home.s06.p2": "Crio projetos pessoais. Gosto de design, interfaces e computadores antigos.",
  "home.s06.p3": "Tecnologia e internet. Sempre estou aprendendo alguma coisa nova.",

  "home.s07.section": "07 · Trabalho",
  "home.s07.title": "Trabalho atual",
  "home.s07.p1": "Atualmente participo de diversos projetos envolvendo criadores de conteúdo.",
  "home.s07.p2": "Também ajudo em projetos criativos voltados para entretenimento.",
  "home.s07.p3": "Meu foco é criar experiências interessantes para comunidades e aproximar pessoas pela internet.",

  "projects.section": "Projetos",
  "projects.title": "Projetos.",
  "projects.open": "ABRIR",
  "projects.window.title": "projetos.exe — Explorador",
  "projects.menu.file": "Arquivo",
  "projects.menu.edit": "Editar",
  "projects.menu.view": "Exibir",
  "projects.menu.favorites": "Favoritos",
  "projects.address.label": "Endereço:",
  "projects.address.value": "C:\\Miguel\\Projetos",
  "projects.loading": "Carregando pastas…",
  "projects.empty": "Nenhum projeto ainda.",
  "projects.status.location": "Meu Computador",
  "projects.item.one": "item",
  "projects.item.many": "itens",
  "projects.object.one": "objeto",
  "projects.object.many": "objetos",
  "projects.date.current": "Atual",
  "projects.section.description": "Descrição",
  "projects.section.tech": "Tecnologias",
  "projects.section.tools": "Ferramentas",
  "projects.section.links": "Links",
  "projects.section.notes": "Observações",
  "projects.link.open": "Abrir",
  "projects.aria.close": "Fechar",

  "profile.section": "Perfil",
  "profile.title": "Perfis.",
  "profile.visit": "VISITAR PERFIL",
  "profile.ready": "Pronto",
  "profile.connected": "Conectado · 100%",
  "profile.window.title": "profiles.exe — Miguel",
  "profile.menu.file": "Arquivo",
  "profile.menu.view": "Exibir",
  "profile.menu.order": "Ordenar",
  "profile.loading": "Carregando perfis…",
  "profile.empty.prefix": "Nenhuma rede social cadastrada. Adicione pelo painel",
  "profile.empty.path": "/miguel/social",
  "profile.item.one": "item",
  "profile.item.many": "itens",

  "contact.section": "Contato",
  "contact.title": "Fale comigo.",
  "contact.resume.title": "curriculo.exe",
  "contact.resume.preview": "Prévia do currículo",
  "contact.resume.download": "Baixar Currículo (PDF)",
  "contact.form.title": "novo_email.exe",
  "contact.form.to": "Para:",
  "contact.form.name": "Nome",
  "contact.form.email": "E-mail",
  "contact.form.company": "Empresa",
  "contact.form.phone": "Número de telefone",
  "contact.form.topic": "Tópico",
  "contact.form.subject": "Assunto",
  "contact.form.subject.select": "Selecione um assunto",
  "contact.form.subject.commercial": "Comercial",
  "contact.form.subject.collab": "Colaboração",
  "contact.form.subject.contractual": "Contratual",
  "contact.form.subject.website": "Website",
 "contact.form.subject.hire": "Me contratar",
 "contact.form.subject.other": "Outro",
  "contact.form.message": "Mensagem",
  "contact.form.message.placeholder": "Escreva sua mensagem aqui...",
  "contact.form.send": "Enviar mensagem",
  "contact.form.sending": "Enviando...",
  "contact.form.success": "Mensagem enviada com sucesso.",
  "contact.form.error": "Não foi possível enviar. Tente novamente.",
  "contact.form.required": "obrigatório",
  "contact.form.optional": "opcional",

  "player.title": "Tocando agora",
  "player.cover": "Capa do Álbum",
  "player.play": "Reproduzir",
  "player.pause": "Pausar",
  "player.stop": "Parar",
  "player.prev": "Anterior",
  "player.next": "Próxima",
  "player.volume": "Volume",
};

const en: Dict = {
  "nav.home": "HOME",
  "nav.projects": "PROJECTS",
  "nav.contact": "CONTACT",
  "nav.profile": "PROFILE",

  "sidebar.tagline": "Personal archive & creative projects.",
  "sidebar.navigation": "Navigation",

  "hero.tagline": "An operating system rebuilt from the year 2000.",
  "hero.subline": "Personal archive · Creative projects · Music · Games · Daily life.",
  "hero.location": "Location",
  "hero.locationValue": "Brazil",
  "hero.system": "System",
  "hero.scroll": "Scroll ↓",

  "home.s01.section": "01 · Introduction",
  "home.s01.title": "Howdy...",
  "home.s01.p1": "My name is Miguel.",
  "home.s01.p2": "I have a huge passion for creating original personal projects.",
  "home.s01.p3": "I've always enjoyed making different things and putting my ideas out on the internet.",

  "home.s02.section": "02 · About me",
  "home.s02.title": "Who am I?",
  "home.s02.p1": "I don't watch many movies or TV shows, but I always welcome recommendations.",
  "home.s02.p2": "One of my biggest passions is music. I listen to practically every genre imaginable.",
  "home.s02.p3": "If you know an artist, album or song you love, recommend it to me — I love discovering new music.",

  "home.s03.section": "03 · Community",
  "home.s03.title": "Communities",
  "home.s03.p1": "I've always liked being part of communities.",
  "home.s03.p2": "I enjoy working with other people, meeting new folks and building ideas together.",
  "home.s03.p3": "The internet has always been a place where I made great friendships.",

  "home.s04.section": "04 · This site",
  "home.s04.title": "This Website",
  "home.s04.p1": "This site exists as a small personal archive.",
  "home.s04.p2": "Here I share projects, interests, day-to-day life and a few curiosities.",
  "home.s04.p3": "It also serves as a kind of digital diary.",
  "home.s04.p4": "If you want to know more about me, my profiles are on the Profile tab.",

  "home.s05.section": "05 · Before you follow",
  "home.s05.title": "Before you follow...",
  "home.s05.p1": "I'm from Brazil.",
  "home.s05.p2": "I always try to be friendly. It's really good to have you here.",
  "home.s05.p3": "If you want to know more about me, check my profiles on the Profile tab.",

  "home.s06.section": "06 · Hobbies",
  "home.s06.title": "Hobbies",
  "home.s06.p1": "I listen to music practically every day. I love video games.",
  "home.s06.p2": "I build personal projects. I love design, interfaces and old computers.",
  "home.s06.p3": "Technology and the internet. I'm always learning something new.",

  "home.s07.section": "07 · Work",
  "home.s07.title": "Current Work",
  "home.s07.p1": "I currently work on several projects involving content creators.",
  "home.s07.p2": "I also help with creative projects aimed at entertainment.",
  "home.s07.p3": "My focus is creating interesting experiences for communities and bringing people together through the internet.",

  "projects.section": "Projects",
  "projects.title": "Projects.",
  "projects.open": "OPEN",
  "projects.window.title": "projects.exe — Explorer",
  "projects.menu.file": "File",
  "projects.menu.edit": "Edit",
  "projects.menu.view": "View",
  "projects.menu.favorites": "Favorites",
  "projects.address.label": "Address:",
  "projects.address.value": "C:\\Miguel\\Projects",
  "projects.loading": "Loading folders…",
  "projects.empty": "No projects yet.",
  "projects.status.location": "My Computer",
  "projects.item.one": "item",
  "projects.item.many": "items",
  "projects.object.one": "object",
  "projects.object.many": "objects",
  "projects.date.current": "Current",
  "projects.section.description": "Description",
  "projects.section.tech": "Technologies",
  "projects.section.tools": "Tools",
  "projects.section.links": "Links",
  "projects.section.notes": "Notes",
  "projects.link.open": "Open",
  "projects.aria.close": "Close",

  "profile.section": "Profile",
  "profile.title": "Profiles.",
  "profile.visit": "VISIT PROFILE",
  "profile.ready": "Ready",
  "profile.connected": "Connected · 100%",
  "profile.window.title": "profiles.exe — Miguel",
  "profile.menu.file": "File",
  "profile.menu.view": "View",
  "profile.menu.order": "Sort",
  "profile.loading": "Loading profiles…",
  "profile.empty.prefix": "No social profiles yet. Add them through",
  "profile.empty.path": "/miguel/social",
  "profile.item.one": "item",
  "profile.item.many": "items",

  "contact.section": "Contact",
  "contact.title": "Say hello.",
  "contact.resume.title": "resume.exe",
  "contact.resume.preview": "Resume preview",
  "contact.resume.download": "Download Resume (PDF)",
  "contact.form.title": "new_email.exe",
  "contact.form.to": "To:",
  "contact.form.name": "Name",
  "contact.form.email": "Email",
  "contact.form.company": "Company",
  "contact.form.phone": "Phone number",
  "contact.form.topic": "Topic",
  "contact.form.subject": "Subject",
  "contact.form.subject.select": "Select a subject",
  "contact.form.subject.commercial": "Commercial",
  "contact.form.subject.collab": "Collaboration",
  "contact.form.subject.contractual": "Contractual",
  "contact.form.subject.website": "Website",
  "contact.form.subject.hire": "Hire me",
  "contact.form.subject.other": "Other",
  "contact.form.message": "Message",
  "contact.form.message.placeholder": "Write your message here...",
  "contact.form.send": "Send message",
  "contact.form.sending": "Sending...",
  "contact.form.success": "Message sent successfully.",
  "contact.form.error": "Couldn't send. Please try again.",
  "contact.form.required": "required",
  "contact.form.optional": "optional",

  "player.title": "Now playing",
  "player.cover": "Album Cover",
  "player.play": "Play",
  "player.pause": "Pause",
  "player.stop": "Stop",
  "player.prev": "Previous",
  "player.next": "Next",
  "player.volume": "Volume",
};

const dict: Record<Locale, Dict> = { pt, en };

// Exported so the admin editor can iterate over every string.
export const PT_DEFAULTS: Dict = pt;

interface I18nCtx {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("pt");
  const [overrides, setOverrides] = useState<Dict>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem("locale") as Locale | null;
    if (stored === "pt" || stored === "en") setLocaleState(stored);
  }, []);

  // Fetch admin overrides once (PT only — as decided).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/public/settings?key=i18n_overrides");
        if (!res.ok) return;
        const json = await res.json();
        const val = json?.data;
        if (!cancelled && val && typeof val === "object") {
          setOverrides(val as Dict);
        }
      } catch {
        /* ignore */
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale === "pt" ? "pt-BR" : "en";
    }
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    if (typeof window !== "undefined") window.localStorage.setItem("locale", l);
  }, []);

  const t = useCallback(
    (key: string) => {
      // Overrides only affect PT — EN stays static per user preference.
      if (locale === "pt" && overrides[key] && overrides[key].trim() !== "") {
        return overrides[key];
      }
      return dict[locale][key] ?? key;
    },
    [locale, overrides],
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={locale}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

export function useT() {
  return useI18n().t;
}
