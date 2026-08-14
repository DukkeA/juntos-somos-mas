FROM node:24-alpine AS build
WORKDIR /workspace
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/package.json
COPY apps/api/package.json apps/api/package.json
COPY shared/package.json shared/package.json
COPY shared shared
COPY apps/api apps/api
RUN pnpm install --frozen-lockfile --filter api...
RUN pnpm --filter @juntos/shared build && pnpm --filter api prisma:generate && pnpm --filter api build

FROM node:24-alpine AS runtime
WORKDIR /workspace
ENV NODE_ENV=production PORT=3001
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/apps/api/node_modules ./apps/api/node_modules
COPY --from=build /workspace/shared ./shared
COPY --from=build /workspace/apps/api/dist ./apps/api/dist
COPY --from=build /workspace/apps/api/package.json ./apps/api/package.json
EXPOSE 3001
CMD ["node", "apps/api/dist/src/main.js"]
