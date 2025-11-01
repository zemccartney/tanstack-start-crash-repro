## Crash repro

Appears to be repro of https://github.com/TanStack/router/issues/5469

Prerequisites:

- Docker

1. `cp .env.example .env`

- creds in example file should be suitable for use

2. `npm run init && npm run dev`

- brings database container up
- migrates database
- starts dev server
- Dev server should crash with the error seen in [error.log](./error.log)

4. Stop dev server

5. delete `src/auth.ts`

6. `npm run dev`

- dev server should start, print an error about failing to resolve a module (`src/auth.ts`, referenced from several other files)

7. Stop dev server

8. Undo `src/auth.ts` deletion e.g. `git checkout -- src/auth.ts`

9. `npm run dev`

- Server should start, all working as expected, apparently

10. Edit `vite.config.ts` e.g. comment out a plugin or add a setting e.g. `optimizeDeps: { force: true }`

- Dev server should crash with the error seen in [error.log](./error.log)
