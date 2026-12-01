FROM oven/bun:1.4.0-alpine

RUN addgroup app && adduser -S -G app app
USER app

WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .

EXPOSE 3000
CMD ["bun", "run", "start"]
