FROM node:22-bookworm-slim

WORKDIR /app

COPY package*json ./

RUN npm ci --omit=dev

COPY ./services/billing/package*json ./services/billing/

RUN npm ci --prefix services/billing --omit=dev

COPY services/billing ./services/billing

COPY shared ./shared

WORKDIR /app/services/billing

EXPOSE 8005

CMD [ "npm","start" ]

