# Japan in Numbers — A Statistical Atlas

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/jianyunyi/japan-in-numbers/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/jianyunyi/japan-in-numbers/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

An original national statistics atlas for Japan that runs entirely in the browser: static files, no build step, no network requests. Every chart is drawn in code as SVG; every figure comes from official sources (Statistics Bureau of Japan, MHLW vital statistics, Cabinet Office, IMF, World Bank) and is labelled with its year.

## What's inside

- **Overview** — the country at a glance: land, forests, households, density and the demographic moment in prose.
- **Population** — a century of population (1920–2024) with the 2010 peak marked; births vs deaths since 1970, including the 2007 crossover and 2024's record-low 721,000 births; age-structure bars by decade with era toggles (65+ share: 7.1% in 1970 → 29.3% in 2024).
- **Society & health** — life expectancy 1960–2023, fertility 1.20, median age, single-person households, education and unemployment.
- **Economy** — GDP by sector donut, per-capita GDP, public debt, inflation, trade and the minimum wage.
- **Regions** — the ten most populous prefectures (2020 census) as a sortable table and bar chart; Greater Tokyo's ≈29% share noted.
- **Sources & method** — where every number comes from and how estimates are marked.

Hover (or tap) the line charts for exact values; the prefecture table sorts by column.

## Run it

Any static file server with `app/` at its root works. With Node 22:

```
node serve.ts
```

then open http://localhost:8080. Or serve `app/` with any static server and open `index.html`.

`main.ts` is the hand-in program: it verifies the inputs, copies `app/` and `screenshots/` to the output directory and writes `dossier.json` using the vendored `vendor/makefun-frontend.ts`.

## Layout

- `app/` — the site itself (plain HTML, CSS and one JavaScript file; no dependencies)
- `screenshots/` — captures of the running site (desktop and phone)
- `vendor/makefun-frontend.ts` — the make.fun dossier library, copied from the bounty kit unchanged
- `main.ts` — the hand-in program described above

MIT licensed.
