/**
 * Every word of the landing page, per language. One interface and a
 * `Record<Locale, HomeStrings>`, so a key written for one language only fails the
 * build; `strings.spec.ts` also checks that lists have the same length.
 *
 * What the miniature tab itself shows (greeting, pane titles, the dock) is not
 * here: it depicts the extension, whose interface is English, in both languages.
 */
import type { Locale } from '../../routes';
import { DAY, type Stage } from '../../lib/day';
import { FEATURES, type Feature } from '../../data/features';

/** A heading with one gradient phrase in it. */
export interface AccentTitle {
  before: string;
  accent: string;
  after?: string;
}

interface Item {
  title: string;
  body: string;
}

export interface HomeStrings {
  pauseMotion: string;
  hero: {
    eyebrow: string;
    line1: string;
    line2: string;
    lede: string;
    add: string;
    see: string;
    specLabel: string;
    capabilities: { clock: string; weather: string; calendar: string; spotify: string; markets: string };
    factsLabel: string;
    facts: { stat: string; title: string; body: string }[];
    skip: string;
  };
  stage: {
    story: Record<Stage, { scene: string; headline: string; body: string }>;
    tryFocus: string;
    stopFocus: string;
    scroll: string;
  };
  intro: {
    eyebrow: string;
    title: AccentTitle;
    lede: (scene: string) => string;
    add: string;
    guide: string;
    local: string;
    compat: string;
  };
  layout: { eyebrow: string; title: AccentTitle; body: string; alt: string; caption: string };
  sidebar: { eyebrow: string; title: AccentTitle; body: string; alt: string; caption: string };
  settings: { eyebrow: string; title: AccentTitle; body: string; alt: string; caption: string };
  rest: { eyebrow: string; title: AccentTitle; features: Feature[] };
  install: { eyebrow: string; title: AccentTitle; add: string; steps: [Item, Item, Item] };
  updates: {
    eyebrow: string;
    title: AccentTitle;
    version: (v: string) => string;
    allPosts: string;
    allReleases: string;
  };
  trust: { title: AccentTitle; lede: string; pills: string[] };
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[]; add: string; see: string };
  oss: { title: AccentTitle; lede: string; source: string; about: string };
}

const en: HomeStrings = {
  pauseMotion: 'Pause motion',
  hero: {
    eyebrow: 'Chrome extension',
    line1: 'A new tab',
    line2: 'worth opening.',
    lede: 'Your layout, your music and your wallpaper, with the calendar, the weather and what you meant to do today - on the tab you already open fifty times a day.',
    add: 'Add to Chrome',
    see: 'See what it does',
    specLabel: 'What it shows',
    capabilities: { clock: 'Clock', weather: 'Weather', calendar: 'Calendar', spotify: 'Spotify', markets: 'Markets' },
    factsLabel: 'Key facts',
    // Each is checkable rather than a claim: the licence is MIT, the privacy policy
    // lists what is stored, and most of the product works signed out.
    facts: [
      { stat: 'MIT', title: 'Open source', body: 'Every line on GitHub' },
      { stat: 'Zero', title: 'Tracking', body: 'No analytics, no ads' },
      { stat: 'Free', title: 'Always', body: 'No account required' },
    ],
    skip: 'Skip to the demonstration',
  },
  stage: {
    story: DAY,
    tryFocus: 'Try focus mode',
    stopFocus: 'Stop Focus',
    scroll: 'Scroll through the day',
  },
  intro: {
    eyebrow: 'That was not a screenshot',
    title: { before: 'It was a ', accent: 'live tab', after: ', showing your time.' },
    lede: (scene) =>
      `WindoM replaces every new tab with this — your clock, your weather, your day, on a background that is actually worth looking at. ${scene} is one of four it ships with, and the lantern-lit house is the one waiting the moment you install it.`,
    add: 'Add to Chrome',
    guide: 'User Guide',
    local: 'Run it locally',
    compat: 'Works on Chrome, Arc, Brave, Edge and any Chromium-based browser.',
  },
  layout: {
    eyebrow: 'Your layout',
    title: { before: 'Put it ', accent: 'where you want it' },
    body: 'Drag a widget to move it, drop it on another to swap them, pull its corner to resize. Start from a template, save your own, or apply one that someone else shared.',
    alt: 'The WindoM layout editor: the Spotify player, clock, finance, quote and quick links widgets, each outlined and labelled, with an editing bar below',
    caption: 'Arranging widgets on the new tab.',
  },
  sidebar: {
    eyebrow: 'One panel',
    title: { before: 'Today and ', accent: 'tomorrow', after: ', in the same place' },
    body: 'Tasks you add in a line, and the calendar you already keep, stacked in one sidebar. It opens from the tab you were going to open anyway.',
    alt: "The WindoM sidebar showing today's tasks above a list of upcoming calendar events",
    caption: 'Tasks and Google Calendar, in the sidebar.',
  },
  settings: {
    eyebrow: 'Yours',
    title: { before: 'Every part of it is ', accent: 'optional' },
    body: 'Clock style, font weight, date format, which widgets appear at all. Turn off everything you do not want and the tab is just a photograph and the time.',
    alt: 'The WindoM settings panel open on the Clock section, showing format, style, colour, size and date options',
    caption: 'Settings, open on the clock.',
  },
  rest: { eyebrow: 'Also in there', title: { before: 'And the ', accent: 'quiet parts' }, features: FEATURES },
  install: {
    eyebrow: 'Install',
    title: { before: 'Your new tab in ', accent: 'seconds' },
    add: 'Add to Chrome',
    steps: [
      { title: '1 · Add to Chrome', body: 'Install from the Chrome Web Store. No account, no sign-up.' },
      { title: '2 · Open a new tab', body: 'That is it. The dashboard is already there.' },
      { title: '3 · Make it yours', body: 'Open settings and turn on only what you want. Everything is optional.' },
    ],
  },
  updates: {
    eyebrow: 'Latest',
    title: { before: 'What’s ', accent: 'new' },
    version: (v) => `Version ${v}`,
    allPosts: 'Read all updates',
    allReleases: 'All releases',
  },
  trust: {
    title: { before: 'No tracking. ', accent: 'Ever.' },
    lede: 'WindoM has no analytics and no advertising. Your settings stay in your browser until you sign in; the privacy policy lists what each feature sends, and what the server logs.',
    pills: ['Open Source', 'MIT License', 'No Analytics', 'No Ads', 'Self-hostable', 'Account Optional'],
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'Questions',
    items: [
      {
        q: 'Do I need an account?',
        a: 'No. The clock, backgrounds, weather, todos, quick links, quotes, search, focus mode, ready-made Spotify playlists and browsing shared templates all work without one. A free account is for Google Calendar, Gmail, GitHub, publishing templates and syncing settings between browsers.',
      },
      {
        q: 'Does it work offline?',
        a: 'The dashboard itself does. Anything that fetches - weather, quotes, calendar, finance - needs a connection, and falls back to cached values where it can.',
      },
      {
        q: 'Does it track me?',
        a: 'No analytics and no ads. Your settings live in Chrome storage. If you create an account, the server stores what that account needs, such as synced settings and connected services, and keeps logs to find faults and abuse. The privacy policy lists all of it.',
      },
      {
        q: 'Which browsers work?',
        a: 'Chrome, Arc, Brave, Edge and any other Chromium-based browser. Firefox is not supported: it uses a different extension model for new-tab replacement.',
      },
      {
        q: 'Can I self-host the backend?',
        a: 'Yes. It is a Fastify API with Postgres, and the whole thing runs under Docker Compose. The local setup guide walks through it.',
      },
      {
        q: 'What happens if I uninstall it?',
        a: 'Chrome removes everything stored locally. If you made an account, you can delete it from Settings to remove the synced copy too.',
      },
    ],
    add: 'Add to Chrome',
    see: 'See what it does',
  },
  oss: {
    title: { before: 'Built in the ', accent: 'open' },
    lede: 'Every line is public, MIT licensed, and built solo. Issues and pull requests are welcome.',
    source: 'View source',
    about: 'About this project',
  },
};

const he: HomeStrings = {
  pauseMotion: 'השהיית התנועה',
  hero: {
    eyebrow: 'תוסף ל-Chrome',
    line1: 'לשונית חדשה',
    line2: 'ששווה לפתוח.',
    lede: 'הפריסה, המוזיקה והרקע שלכם, יחד עם היומן, מזג האוויר ומה שתכננתם לעשות היום - בלשונית שאתם ממילא פותחים חמישים פעם ביום.',
    add: 'הוספה ל-Chrome',
    see: 'מה אפשר לעשות עם זה',
    specLabel: 'מה מוצג',
    capabilities: { clock: 'שעון', weather: 'מזג אוויר', calendar: 'יומן', spotify: 'Spotify', markets: 'שווקים' },
    factsLabel: 'עיקרי הדברים',
    facts: [
      { stat: 'MIT', title: 'קוד פתוח', body: 'כל שורה ב-GitHub' },
      { stat: 'אפס', title: 'מעקב', body: 'בלי אנליטיקה ובלי פרסומות' },
      { stat: 'חינם', title: 'תמיד', body: 'בלי חובת חשבון' },
    ],
    skip: 'דילוג להדגמה',
  },
  stage: {
    story: {
      morning: {
        scene: 'זריחה מעל אגם שקט',
        headline: 'היום שלכם, עוד לפני ששאלתם',
        body: 'פותחים לשונית והיום כבר שם: מה ביומן, מה צריך לעשות ומה מזג האוויר. בלי ללחוץ על כלום.',
      },
      afternoon: {
        scene: 'אור שמש מתפזר על מים פתוחים',
        headline: 'הדברים שאתם בודקים שוב ושוב',
        body: 'השווקים, ה-pull request שאתם מחכים לו, מזג האוויר לדרך הביתה. מגיעים מהמקורות שאתם כבר משתמשים בהם, בלי להחזיק עוד לשונית פתוחה.',
      },
      evening: {
        scene: 'בית מואר בפנסים מתחת לוויסטריה זוהרת',
        headline: 'והחלקים שהם רק שלכם',
        body: 'מה מתנגן, איפה הייתם, הקישורים שאתם חוזרים אליהם. הרקע הזה הוא מה שתקבלו ביום הראשון.',
      },
      night: {
        scene: 'זוהר קוטב מעל בקתה מכוסה שלג',
        headline: 'או שום דבר מזה',
        body: 'מצב פוקוס משתלט על המסך ומסתיר את כל השאר עד שהטיימר נגמר.',
      },
    },
    tryFocus: 'נסו את מצב הפוקוס',
    stopFocus: 'עצירת הפוקוס',
    scroll: 'גללו לאורך היום',
  },
  intro: {
    eyebrow: 'זה לא היה צילום מסך',
    title: { before: 'זו הייתה ', accent: 'לשונית חיה', after: ', שמציגה את השעה שלכם.' },
    lede: (scene) =>
      `WindoM מחליף כל לשונית חדשה בזה: השעון שלכם, מזג האוויר שלכם, היום שלכם, על רקע שבאמת כיף להסתכל עליו. ${scene} - אחד מארבעה רקעים שמגיעים איתו, והבית המואר בפנסים הוא זה שמחכה לכם ברגע ההתקנה.`,
    add: 'הוספה ל-Chrome',
    guide: 'המדריך למשתמש',
    local: 'הרצה מקומית',
    compat: 'עובד ב-Chrome, Arc, Brave, Edge ובכל דפדפן מבוסס Chromium.',
  },
  layout: {
    eyebrow: 'הפריסה שלכם',
    title: { before: 'כל דבר ', accent: 'איפה שנוח לכם' },
    body: 'גוררים ווידג׳ט כדי להזיז אותו, מניחים אותו על אחר כדי להחליף ביניהם, ומושכים בפינה כדי לשנות גודל. אפשר להתחיל מתבנית, לשמור תבנית משלכם, או להחיל תבנית שמישהו אחר שיתף.',
    alt: 'עורך הפריסה של WindoM: נגן Spotify, שעון, שוקי הון, ציטוט וקישורים מהירים, כל אחד מסומן במסגרת ובשם, ומתחתם סרגל עריכה',
    caption: 'סידור הווידג׳טים בלשונית החדשה.',
  },
  sidebar: {
    eyebrow: 'פאנל אחד',
    title: { before: 'היום ו', accent: 'מחר', after: ', באותו מקום' },
    body: 'משימות שמוסיפים בשורה אחת והיומן שאתם כבר מנהלים, זה מעל זה בסרגל צד אחד. הוא נפתח מהלשונית שממילא התכוונתם לפתוח.',
    alt: 'סרגל הצד של WindoM: המשימות של היום מעל רשימת האירועים הקרובים ביומן',
    caption: 'משימות ו-Google Calendar, בסרגל הצד.',
  },
  settings: {
    eyebrow: 'שלכם',
    title: { before: 'כל חלק בו הוא ', accent: 'אופציונלי' },
    body: 'סגנון השעון, עובי הגופן, תבנית התאריך, ואילו ווידג׳טים מופיעים בכלל. כבו את כל מה שלא צריך והלשונית היא רק תמונה ושעה.',
    alt: 'חלון ההגדרות של WindoM פתוח על Clock: תבנית, סגנון, צבע, גודל ותאריך',
    caption: 'ההגדרות, פתוחות על השעון.',
  },
  rest: {
    eyebrow: 'יש שם גם',
    title: { before: 'וה', accent: 'דברים השקטים' },
    features: [
      { title: 'פריסה', detail: 'גוררים, מחליפים ומשנים גודל של ווידג׳טים ברשת.' },
      { title: 'תבניות', detail: 'מוכנות, שלכם, או כאלה שאחרים שיתפו.' },
      { title: 'שעון וברכה', detail: 'אישיים, ומשתנים לפי שעת היום.' },
      { title: 'מזג אוויר', detail: 'תנאים בזמן אמת מ-Open-Meteo. בלי מפתח API ובלי חשבון.' },
      { title: 'רקעים', detail: 'תמונות מתחלפות מ-Unsplash, או תמונה שלכם.' },
      { title: 'Google Calendar', detail: 'האירועים הקרובים, מסונכרנים לסרגל הצד.' },
      { title: 'Spotify', detail: 'פלייליסטים בלי חשבון. מתחברים לספרייה שלכם; עם Premium, ההשמעה בתוך הלשונית.' },
      { title: 'פיננסים', detail: 'מניות וקריפטו מ-Yahoo Finance ומ-CoinGecko.' },
      { title: 'GitHub', detail: 'pull requests ו-issues פתוחים מכל המאגרים שלכם.' },
      { title: 'משימות', detail: 'רשימה מקומית שתמיד במרחק לשונית אחת.' },
      { title: 'מצב פוקוס', detail: 'ספירה לאחור בלי הסחות, שמסתירה את כל השאר.' },
      { title: 'קישורים מהירים', detail: 'קיצורים מוצמדים ו-dock בכל לשונית חדשה.' },
      { title: 'היסטוריית לשוניות', detail: 'הגלישה האחרונה, זמינה מסרגל הצד.' },
      { title: 'ציטוט יומי', detail: 'ציטוט חדש בכל יום.' },
      { title: 'חיפוש', detail: 'Google, Bing, DuckDuckGo או Brave.' },
      { title: 'סנכרון בענן', detail: 'חשבון אופציונלי שמעביר הגדרות בין מכשירים.', badge: 'Beta' },
    ],
  },
  install: {
    eyebrow: 'התקנה',
    title: { before: 'הלשונית החדשה שלכם ', accent: 'בתוך שניות' },
    add: 'הוספה ל-Chrome',
    steps: [
      { title: '1 · מוסיפים ל-Chrome', body: 'מתקינים מחנות האינטרנט של Chrome. בלי חשבון ובלי הרשמה.' },
      { title: '2 · פותחים לשונית חדשה', body: 'זהו. הלוח כבר שם.' },
      { title: '3 · מתאימים לעצמכם', body: 'פותחים את ההגדרות ומדליקים רק את מה שרוצים. הכול אופציונלי.' },
    ],
  },
  updates: {
    eyebrow: 'אחרונים',
    title: { before: 'מה ', accent: 'חדש' },
    version: (v) => `גרסה ${v}`,
    allPosts: 'לכל העדכונים',
    allReleases: 'כל הגרסאות',
  },
  trust: {
    title: { before: 'בלי מעקב. ', accent: 'אף פעם.' },
    lede: 'ב-WindoM אין אנליטיקה ואין פרסומות. ההגדרות נשארות בדפדפן שלכם עד שאתם מתחברים לחשבון; מדיניות הפרטיות מפרטת מה כל תכונה שולחת ומה השרת רושם ביומנים.',
    pills: ['קוד פתוח', 'רישיון MIT', 'בלי אנליטיקה', 'בלי פרסומות', 'אפשר לארח עצמאית', 'חשבון לא חובה'],
  },
  faq: {
    eyebrow: 'שאלות ותשובות',
    title: 'שאלות',
    items: [
      {
        q: 'צריך חשבון?',
        a: 'לא. השעון, הרקעים, מזג האוויר, המשימות, הקישורים המהירים, הציטוטים, החיפוש, מצב הפוקוס, הפלייליסטים המוכנים של Spotify והעיון בתבניות משותפות עובדים בלי חשבון. חשבון חינמי נדרש ל-Google Calendar, ל-Gmail, ל-GitHub, לפרסום תבניות ולסנכרון הגדרות בין דפדפנים.',
      },
      {
        q: 'זה עובד בלי אינטרנט?',
        a: 'הלוח עצמו כן. כל מה שנמשך מהרשת - מזג אוויר, ציטוטים, יומן, פיננסים - דורש חיבור, ומציג ערכים שמורים כשאפשר.',
      },
      {
        q: 'זה עוקב אחריי?',
        a: 'אין אנליטיקה ואין פרסומות. ההגדרות שמורות באחסון של Chrome. אם פתחתם חשבון, השרת שומר את מה שהחשבון צריך, כמו הגדרות מסונכרנות ושירותים מחוברים, ורושם יומנים כדי לאתר תקלות ושימוש לרעה. הכול מפורט במדיניות הפרטיות.',
      },
      {
        q: 'באילו דפדפנים זה עובד?',
        a: 'Chrome, Arc, Brave, Edge וכל דפדפן אחר מבוסס Chromium. Firefox לא נתמך: מודל התוספים שלו להחלפת הלשונית החדשה שונה.',
      },
      {
        q: 'אפשר לארח את השרת בעצמי?',
        a: 'כן. זה API ב-Fastify עם Postgres, והכול רץ ב-Docker Compose. המדריך להרצה מקומית עובר על זה צעד אחר צעד.',
      },
      {
        q: 'מה קורה אם מסירים את התוסף?',
        a: 'Chrome מוחק את כל מה ששמור מקומית. אם יצרתם חשבון, אפשר למחוק אותו דרך Settings כדי להסיר גם את העותק המסונכרן.',
      },
    ],
    add: 'הוספה ל-Chrome',
    see: 'מה אפשר לעשות עם זה',
  },
  oss: {
    title: { before: 'נבנה ', accent: 'בגלוי' },
    lede: 'כל שורה ציבורית, ברישיון MIT, ונבנתה על ידי אדם אחד. issues ו-pull requests יתקבלו בברכה.',
    source: 'לקוד המקור',
    about: 'על הפרויקט',
  },
};

export const HOME_STRINGS: Record<Locale, HomeStrings> = { en, he };
