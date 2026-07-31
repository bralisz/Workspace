import type { SiteContent } from "./types";

/**
 * English content. Any missing field falls back to `pt`.
 */
export const en: SiteContent = {
  meta: {
    home: {
      title: "Miguel — Personal archive",
      description:
        "Miguel's personal site — creative projects, music, games and daily life. An operating system rebuilt from the year 2000.",
      ogTitle: "Miguel — Personal archive",
      ogDescription:
        "Miguel's personal site — creative projects, music, games and daily life. An operating system rebuilt from the year 2000.",
    },
    projects: {
      title: "Projects — Miguel",
      description:
        "A projects File Explorer with Windows XP aesthetics reinterpreted through modern Glassmorphism.",
      ogTitle: "Projects — Miguel",
      ogDescription:
        "A projects File Explorer with Windows XP aesthetics reinterpreted through modern Glassmorphism.",
    },
    profile: {
      title: "Profile — Miguel",
      description:
        "Miguel's profiles across the internet — each social network presented as an independent window with Glass Premium aesthetics.",
      ogTitle: "Profile — Miguel",
      ogDescription:
        "Miguel's profiles across the internet — each social network presented as an independent window with Glass Premium aesthetics.",
    },
    contact: {
      title: "Contact — Miguel",
      description: "Say hello — send a message or download the resume.",
      ogTitle: "Contact — Miguel",
      ogDescription:
        "Say hello — send a message about work or collaboration, or download Miguel's resume.",
    },
  },


  nav: {
    home: "HOME",
    projects: "PROJECTS",
    sites: "SITES",
    contact: "CONTACT",
    profile: "PROFILE",
  },

  sidebar: {
    tagline: "Personal archive & creative projects.",
    navigation: "Navigation",
  },

  hero: {
    title: "Miguel Rodrigues",
    tagline: "An operating system rebuilt from the year 2000.",
    subline: "Personal archive · Creative projects · Music · Games · Daily life.",
    locationLabel: "Location",
    locationValue: "Brazil",
    system: "System",
    scroll: "Scroll ↓",
  },

  home: {
    blocks: [
      {
        section: "01 · Introduction",
        title: "Howdy...",
        paragraphs: [
          "My name is Miguel.",
          "I have a huge passion for creating original personal projects.",
          "I've always enjoyed making different things and putting my ideas out on the internet.",
        ],
      },
      {
        section: "02 · About me",
        title: "Who am I?",
        paragraphs: [
          "I don't watch many movies or TV shows, but I always welcome recommendations.",
          "One of my biggest passions is music. I listen to practically every genre imaginable.",
          "If you know an artist, album or song you love, recommend it to me — I love discovering new music.",
        ],
      },
      {
        section: "03 · Community",
        title: "Communities",
        paragraphs: [
          "I've always liked being part of communities.",
          "I enjoy working with other people, meeting new folks and building ideas together.",
          "The internet has always been a place where I made great friendships.",
        ],
      },
      {
        section: "04 · This site",
        title: "This Website",
        paragraphs: [
          "This site exists as a small personal archive.",
          "Here I share projects, interests, day-to-day life and a few curiosities.",
          "It also serves as a kind of digital diary.",
          "If you want to know more about me, my profiles are on the Profile tab.",
        ],
      },
      {
        section: "05 · Before you follow",
        title: "Before you follow...",
        paragraphs: [
          "I'm from Brazil.",
          "I always try to be friendly. It's really good to have you here.",
          "If you want to know more about me, check my profiles on the Profile tab.",
        ],
      },
      {
        section: "06 · Hobbies",
        title: "Hobbies",
        paragraphs: [
          "I listen to music practically every day. I love video games.",
          "I build personal projects. I love design, interfaces and old computers.",
          "Technology and the internet. I'm always learning something new.",
        ],
      },
      {
        section: "07 · Work",
        title: "Current Work",
        paragraphs: [
          "I currently work on several projects involving content creators.",
          "I also help with creative projects aimed at entertainment.",
          "My focus is creating interesting experiences for communities and bringing people together through the internet.",
        ],
      },
    ],
  },

  projects: {
    section: "Projects",
    title: "Projects.",
    open: "OPEN",
    windowTitle: "projects.exe — Explorer",
    menu: {
      file: "File",
      edit: "Edit",
      view: "View",
      favorites: "Favorites",
    },
    address: {
      label: "Address:",
      value: "C:\\Miguel\\Projects",
    },
    loading: "Loading folders…",
    empty: "No projects yet.",
    statusLocation: "My Computer",
    itemOne: "item",
    itemMany: "items",
    objectOne: "object",
    objectMany: "objects",
    dateCurrent: "Current",
    sections: {
      description: "Description",
      tech: "Technologies",
      tools: "Tools",
      links: "Links",
      notes: "Notes",
    },
    linkOpen: "Open",
    closeAria: "Close",
    folders: {
      uncategorized: "Uncategorized",
      back: "Back",
      emptyFolder: "No projects in this folder yet.",
      projectOne: "project",
      projectMany: "projects",
    },
  },

  sites: {
    title: "Sites.",
    empty: "No sites published yet.",
  },

  profile: {

    section: "Profile",
    title: "Profiles.",
    visit: "VISIT PROFILE",
    ready: "Ready",
    connected: "Connected · 100%",
    windowTitle: "profiles.exe — Miguel",
    menu: { file: "File", view: "View", order: "Sort" },
    loading: "Loading profiles…",
    empty: {
      prefix: "No social profiles yet. Add them through",
      path: "/miguel/social",
    },
    itemOne: "item",
    itemMany: "items",
  },

  contact: {
    section: "Contact",
    title: "Say hello.",
    intro: "",
    helperText: "",
    resume: {
      title: "resume.exe",
      preview: "Resume preview",
      download: "Download Resume (PDF)",
      hint: "",
    },
    form: {
      title: "new_email.exe",
      to: "To:",
      name: "Name",
      email: "Email",
      company: "Company",
      phone: "Phone number",
      topic: "Topic",
      subject: "Subject",
      subjectPlaceholder: "Select a subject",
      subjectOptions: {
        hire: "Hire me",
        commercial: "Commercial",
        website: "Website",
        collab: "Collaboration",
        contractual: "Contractual",
        other: "Other",
      },
      message: "Message",
      messagePlaceholder: "Write your message here...",
      send: "Send message",
      sending: "Sending...",
      success: "Message sent successfully.",
      error: "Couldn't send. Please try again.",
      required: "required",
      optional: "optional",
    },
    links: [
      { id: "resume", label: "Resume", value: "", url: "", helper: "Download my resume (PDF)" },
      { id: "linkedin", label: "LinkedIn", value: "", url: "", helper: "My LinkedIn profile" },
    ],
    linksTitle: "links.exe",
  },

  footer: {
    smallText: "",
  },

  globals: {
    player: {
      title: "Now playing",
      cover: "Album Cover",
      play: "Play",
      pause: "Pause",
      stop: "Stop",
      prev: "Previous",
      next: "Next",
      volume: "Volume",
      progress: "Progress",
      caption:
        "The tracks listed here are among my favorites/saved on Spotify. Click a cover to listen there.",
    },
  },
};
