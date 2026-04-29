FROM node:20-alpine AS builder
WORKDIR /app
COPY . .
RUN npm install --legacy-peer-deps
FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app . 
EXPOSE 5000
CMD ["node", "server.js"]
