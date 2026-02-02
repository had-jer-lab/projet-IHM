FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN rm -f package-lock.json && npm install --legacy-peer-deps

COPY . .

RUN CI=false npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

# Nginx config بسيط
RUN echo 'server { \
    listen 80; \
    server_name localhost; \
    root /usr/share/nginx/html; \
    index index.html; \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]