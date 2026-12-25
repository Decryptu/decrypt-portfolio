# [decrypt.im](https://decrypt.im)

Portfolio of Decrypt, forward deployed engineer (product, backend, auth,
self-hosted infrastructure and design). Built with [Next.js](https://nextjs.org/),
[Tailwind CSS](https://tailwindcss.com/), [Velite](https://velite.js.org/) and
deployed on [Vercel](https://vercel.com/).

![I am Designer logo](public/IamDesigner!English.png)

## Development

Create a `.env` file from `.env.example`, then run:

```sh
bun install
bun dev
```

## Structure

- `src/app/automations`: automation service page
- `src/app/_ai-chat`: AI chat service page, kept out of routing as a private folder
- `src/app/projects`: portfolio projects (content in `src/content/projects`,
  `headline` completes the page title, `stack` is optional; tag order lives in
  `src/lib/tags.ts`)
- `src/app/experiments`: visual experiments
- `src/lib/contact-actions.ts`: shared contact form action

## Credits

Originally forked from [chronark](https://github.com/chronark/chronark.com).
