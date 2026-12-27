# Production image for the DocForge frontend (Next.js standalone output).
#
# NEXT_PUBLIC_API_URL is read at BUILD time: Next.js inlines NEXT_PUBLIC_*
# values and bakes the /api/v1 rewrite destination (next.config.ts) into the
# build. Changing the backend URL therefore needs a rebuild, not a restart.
# On Coolify, tick "Build Variable" on NEXT_PUBLIC_API_URL.

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# The lockfile is written by npm 11. The npm 10 bundled with node 22 wrongly
# rejects it ("Missing: @emnapi/... from lock file", from Tailwind v4's
# optional wasm packages), so install with the npm used in development.
RUN npm install -g npm@11.6.2 --no-audit --no-fund && npm ci --no-audit --no-fund

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_TELEMETRY_DISABLED=1
RUN test -n "$NEXT_PUBLIC_API_URL" || (echo "NEXT_PUBLIC_API_URL build arg is required" && exit 1)
RUN npm run build

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs
COPY --from=build /app/public ./public
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
