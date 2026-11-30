FROM node:22-bookworm-slim

WORKDIR /app

COPY package*json ./

RUN npm ci --omit=dev

COPY ./services/interview/package*json ./services/interview/

RUN npm ci --prefix services/interview --omit=dev

COPY services/interview ./services/interview

COPY shared ./shared

WORKDIR /app/services/interview

EXPOSE 8003

CMD [ "npm","start" ]

