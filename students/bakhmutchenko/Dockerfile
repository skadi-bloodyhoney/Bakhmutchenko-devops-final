# Легкий офіційний образ Node.js (LTS) на Alpine Linux
FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

# 1) Спочатку лише файли залежностей — цей шар кешується,
#    доки не змінюються package.json / package-lock.json
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# 2) Потім код застосунку (змінюється найчастіше)
COPY src ./src

# Запуск від непривілейованого користувача
USER node

EXPOSE 3000

# Docker сам перевіряє, що застосунок відповідає
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1

CMD ["node", "src/server.js"]
