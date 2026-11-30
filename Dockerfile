FROM node:22.23.5-alpine

RUN addgroup app && adduser -S -G app app
USER app

WORKDIR /app
COPY package*.json .
RUN npm ci
COPY . .

EXPOSE 3000

CMD ["npm", "start"]