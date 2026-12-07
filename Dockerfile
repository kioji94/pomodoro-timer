# Stage 1: test and build
FROM node:22-alpine AS build
WORKDIR /app
COPY . .
RUN npm test && npm run check && npm run build

# Stage 2: serve static files as a non-root user
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK CMD wget -qO- http://localhost:8080/ >/dev/null || exit 1
