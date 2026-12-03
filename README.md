# Matematika

Interactive math learning platform for Uzbekistan — kindergarten, school (grades 1–11) and university — in Uzbek (Latin), Russian and English.

Built with Next.js 16 (App Router, Cache Components), Tailwind CSS v4, shadcn/ui and motion.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
```

## Check before pushing

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Structure

- `src/app/[lang]/(site)` — catalogue pages (home, school, grade topics, topic hub, workbook list)
- `src/app/[lang]/(play)` — full-screen interactive lessons and workbook exercises
- `src/content` — textbook topics and workbook exercises
- `src/lessons` — interactive lessons per topic (`grade-5/…`)
- `src/components/lesson` — lesson player, steps and figures
- `src/i18n` — dictionaries (uz, ru, en)

## Deploy

Vercel, zero config: import the repository, framework preset **Next.js**, no environment variables needed.
