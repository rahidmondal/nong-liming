<div align="center">

<img src="public/pwa-icon.svg" alt="Nong LiMing logo" width="128" height="128">

# Nong LiMing · น้องลีมิง

**Learn to read, hear and speak Thai, a few minutes a day.** 🇹🇭

[![Version](https://img.shields.io/static/v1?label=version&message=0.12.1&color=blue)](https://github.com/rahidmondal/nong-liming)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![PWA Ready](https://img.shields.io/badge/PWA-ready-blueviolet)](https://rahidmondal.com/nong-liming/)

### [👉 Open the app](https://rahidmondal.com/nong-liming/)

Free, no account, works offline. Your progress stays on your device.

</div>

---

## Sà-wàt-dii khráp! 👋

I'm Nong LiMing. We met at a Chinese New Year festival in New York, and I promised to show you Thailand. My family runs a little restaurant in Pattaya, and I'd love for you to visit.

There's one small problem: you booked your flight to **Chiang Mai** by mistake. So you'll cross the country on your own, learning the Thai you need along the way. Don't worry, I'll text you as you go. 😄

This app is how you get there. You don't need to know any Thai to start.

<div align="center">
<img src="docs/images/today.png" alt="The Today screen with a note from Nong LiMing" width="300">
</div>

---

## How a day works

You open the app, and **Today** tells you the one thing to do next. No menus to dig through.

```mermaid
flowchart LR
  A[Open Today] --> B{Reviews waiting?}
  B -- yes --> C[Quick review]
  B -- no --> D[Today's lesson]
  C --> D
  D --> E[Done for today 🎉]
  E --> F[Optional: earn baht on your journey]
```

- **Short lessons.** One course day takes about 15–20 minutes.
- **Reviews that come back at the right time.** Anything you miss comes back the next day, and things you know come back less often.
- **Breaks are fine.** If you skip a few days, you pick up where you left off. You never start over.

---

## The 45-day course

The course starts with your ears: greetings, numbers and food words you can say out loud on day one. Letters come in a few at a time, until you can read street signs and menus.

| Days | You'll learn to… |
| --- | --- |
| 1–10 | Say hello, count, order food, and read your first letters |
| 11–20 | Ask where things are, take a taxi, tell the time, and use tone marks |
| 21–30 | Get help when you're ill, chat, eat out, shop and get around |
| 31–45 | Talk about the past and future, read Thai digits, book a hotel, and read real signs and menus |

The romanization stays the same throughout (*sà-wàt-dii khráp*), and you can listen to every word.

---

## Journey to Pattaya 🚆

You use what you learn on a trip across Thailand.

- **Chiang Mai → Bangkok → Pattaya.** Do small jobs: greet people, read signs, pay at a stall, give a driver directions. Each job earns baht for your train and bus tickets.
- **The street comes into focus as you learn.** Thai signs start out blurry. Each letter you learn sharpens on every sign that uses it.
- **Playing counts as revision.** Your answers in the game update your reviews, the same way lessons do.
- **The ending:** reach his family's restaurant in Pattaya and read Nong LiMing's menu yourself.

<div align="center">
<img src="docs/images/journey-bangkok.png" alt="Yaowarat, Bangkok's Chinatown, in Journey to Pattaya" width="300">
&nbsp;&nbsp;
<img src="docs/images/journey-reunion.png" alt="Nong LiMing hands you the menu at his family restaurant" width="300">
</div>

---

## More ways to practise

| Tool | What it's for |
| --- | --- |
| 📖 **Reference** | All 44 consonants, the vowels, numbers and the five tones, with sound |
| 🎵 **Tone trainer** | Train your ear to hear the five tones |
| 🃏 **Flashcards** | Spaced-repetition decks, including Anki `.apkg` import and ready-made Thai decks |
| 🏗️ **Word builder** | Put syllables together slot by slot and hear them |
| ✍️ **Writing pad** | Write Thai by hand and get it recognised |
| 📚 **Dictionary** | Look up a word and add it to a deck |
| 📊 **Me** | Your streak, what you know, and how your trip is going |

---

## Private by design 🔒

- Everything is stored in your browser, and nothing is sent anywhere.
- Install it to your home screen and it works offline.
- Back up and restore your progress in **Settings**, on the Me page.

---

## For developers

Want to run it locally or help out? You're very welcome.

### Run it

You'll need [Node.js](https://nodejs.org/) (latest LTS) and [pnpm](https://pnpm.io/).

```bash
git clone https://github.com/rahidmondal/nong-liming.git
cd nong-liming
pnpm install
pnpm dev
```

Then open the address it prints (it ends in `/nong-liming/`).

### Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm preview` | Preview the production build |
| `pnpm lint` | Run ESLint |
| `pnpm format` | Format with Prettier |
| `pnpm test` | Run the tests once |
| `pnpm test:watch` | Run the tests in watch mode |
| `pnpm test:coverage` | Run the tests with coverage |
| `pnpm check:performance` | Check the startup bundle against its budget (after a build) |

### Built with

| Layer | Technology |
| --- | --- |
| App | [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Build | [Vite (Rolldown)](https://vite.dev/) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com/) + [Framer Motion](https://www.framer.com/motion/) |
| Storage | [Dexie.js](https://dexie.org/) (IndexedDB) |
| 3D | [three.js](https://threejs.org/) |
| Handwriting | [Tesseract.js](https://tesseract.projectnaptha.com/) |
| Offline | [Vite PWA](https://vite-pwa-org.netlify.app/) + [Workbox](https://developer.chrome.com/docs/workbox) |
| Icons and font | [Lucide](https://lucide.dev/) and [Sarabun](https://fonts.google.com/specimen/Sarabun) |
| Tests | [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) |

### Contributing

Found a mistake in the Thai, a bug, or an idea? Please [open an issue](https://github.com/rahidmondal/nong-liming/issues). Corrections from Thai speakers are especially welcome.

---

## License

MIT. See [LICENSE](LICENSE).

<div align="center">

Khàawp-khun khráp, thank you for stopping by! 🙏

</div>
