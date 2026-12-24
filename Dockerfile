# Action CRM server image (monorepo build with pnpm + turbo).
FROM node:22-alpine

RUN corepack enable
WORKDIR /app

# Install workspace dependencies first for better layer caching.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps ./apps
COPY packages ./packages
COPY scripts ./scripts
RUN pnpm install --frozen-lockfile

# Build the server (and everything it depends on).
RUN pnpm turbo run build --filter @engine/server

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# Migrations are intentionally NOT run at startup - run them once per deploy:
#   docker compose run --rm app node packages/db/dist/migrate.js
CMD ["node", "apps/server/dist/index.js"]
