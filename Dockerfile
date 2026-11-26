FROM node:22-slim

WORKDIR /app

# Build dependencies for better-sqlite3 native binary if prebuilds unavailable
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
COPY server/package*.json ./server/

RUN npm install && npm --prefix server install

COPY . .

RUN npm run build

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

CMD ["node", "server/index.js"]
