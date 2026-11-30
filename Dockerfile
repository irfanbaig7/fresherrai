FROM node:22-bookworm-slim AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
ARG VITE_FIREBASE_APIKEY
ARG VITE_RAZORPAY_KEY_ID
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev
COPY backend/gateway/package.json backend/gateway/package-lock.json ./gateway/
RUN npm ci --prefix gateway --omit=dev
COPY backend/gateway/ ./gateway/
COPY backend/shared/ ./shared/
COPY --from=frontend /app/frontend/dist ./frontend
WORKDIR /app/gateway
ENV NODE_ENV=production PORT=8000 PREPOK_FRONTEND_DIR=/app/frontend
USER node
EXPOSE 8000
CMD ["node", "index.js"]
