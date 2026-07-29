/**
 * Central content model for the site.
 *
 * Every visible string on the site lives inside a `SiteContent` object,
 * organized by section. Each locale provides one `SiteContent`.
 *
 * Adding a new field:
 *   1. add it to `pt` and `en` (types are inferred from `pt`)
 *   2. consume it via `useContent()` in a component
 *
 * Adding a new locale:
 *   1. create `src/content/<locale>.ts` matching the `SiteContent` shape
 *   2. register it in `src/content/index.ts` (`registry`)
 *   3. extend the `Locale` union in `src/lib/i18n.tsx`
 */

export interface Meta {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
}

export interface HomeBlock {
  /** Small caption above the title (e.g. "01 · Introduction"). */
  section: string;
  title: string;
  /** One paragraph per array entry — add/remove freely. */
  paragraphs: string[];
  /** Optional short note rendered under the paragraphs. */
  note?: string;
}

export interface Hero {
  title: string;
  tagline: string;
  subline: string;
  locationLabel: string;
  locationValue: string;
  system: string;
  scroll: string;
}

export interface Home {
  blocks: HomeBlock[];
}

export interface ContactLink {
  id: string;
  label: string;
  value: string;
  url?: string;
  helper?: string;
  hidden?: boolean;
}

export interface ContactForm {
  title: string;
  to: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  topic: string;
  subject: string;
  subjectPlaceholder: string;
  subjectOptions: {
    commercial: string;
    collab: string;
    contractual: string;
    website: string;
    hire: string;
    other: string;
  };
  message: string;
  messagePlaceholder: string;
  send: string;
  sending: string;
  success: string;
  error: string;
  required: string;
  optional: string;
}

export interface Contact {
  section: string;
  title: string;
  intro?: string;
  helperText?: string;
  resume: {
    title: string;
    preview: string;
    download: string;
    hint?: string;
  };
  form: ContactForm;
  links: ContactLink[];
  /** Title of the links + resume panel rendered below the form. */
  linksTitle: string;
}

export interface Projects {
  section: string;
  title: string;
  open: string;
  windowTitle: string;
  menu: { file: string; edit: string; view: string; favorites: string };
  address: { label: string; value: string };
  loading: string;
  empty: string;
  statusLocation: string;
  itemOne: string;
  itemMany: string;
  objectOne: string;
  objectMany: string;
  dateCurrent: string;
  sections: {
    description: string;
    tech: string;
    tools: string;
    links: string;
    notes: string;
  };
  linkOpen: string;
  closeAria: string;
  /** Labels for the folder navigation view. Optional — falls back to sensible defaults. */
  folders?: {
    uncategorized: string;
    back: string;
    emptyFolder: string;
    projectOne: string;
    projectMany: string;
  };
}

export interface Sites {
  title: string;
  empty: string;
}

export interface Profile {
  section: string;
  title: string;
  visit: string;
  ready: string;
  connected: string;
  windowTitle: string;
  menu: { file: string; view: string; order: string };
  loading: string;
  empty: { prefix: string; path: string };
  itemOne: string;
  itemMany: string;
}


export interface Sidebar {
  tagline: string;
  navigation: string;
}

export interface Nav {
  home: string;
  projects: string;
  sites: string;
  contact: string;
  profile: string;
}

export interface Player {
  title: string;
  cover: string;
  play: string;
  pause: string;
  stop: string;
  prev: string;
  next: string;
  volume: string;
  progress: string;
  /** Small caption rendered under the mini-player. Optional. */
  caption?: string;
}

export interface Footer {
  smallText?: string;
}

export interface Globals {
  player: Player;
}

export interface SiteContent {
  meta: {
    home: Meta;
    projects: Meta;
    profile: Meta;
    contact: Meta;
  };
  nav: Nav;
  sidebar: Sidebar;
  hero: Hero;
  home: Home;
  projects: Projects;
  sites: Sites;
  profile: Profile;
  contact: Contact;
  footer: Footer;
  globals: Globals;
}

