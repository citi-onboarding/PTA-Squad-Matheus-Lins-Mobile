# Web build of the app, served as static files (the published environment has
# no store release, so managers open it in the phone browser).
FROM node:24-alpine AS base

WORKDIR /app
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
# corepack install reads the pinned version from "packageManager" and caches
# pnpm in this layer, so later stages reuse it.
RUN corepack enable
COPY package.json ./
RUN corepack install && pnpm --version

FROM base AS dependencies

COPY pnpm-lock.yaml .npmrc ./
# Scripts stay off: `prepare` installs Git hooks and syncs agent skills, which
# a container does not need.
RUN pnpm install --frozen-lockfile --ignore-scripts

FROM base AS builder

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
# EXPO_PUBLIC_* values are inlined into the bundle at build time; Railway
# passes service variables declared here as build arguments.
ARG EXPO_PUBLIC_API_URL
ARG EXPO_PUBLIC_ENV=production
ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL
ENV EXPO_PUBLIC_ENV=$EXPO_PUBLIC_ENV
RUN test -n "$EXPO_PUBLIC_API_URL" || (echo "EXPO_PUBLIC_API_URL is required" >&2 && exit 1)
RUN pnpm build:web

FROM nginxinc/nginx-unprivileged:1.29-alpine AS runner

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
