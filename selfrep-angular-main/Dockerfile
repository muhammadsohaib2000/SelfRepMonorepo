FROM node:14.15-alpine as build-step

WORKDIR /app
COPY package.json ./
RUN npm install

COPY . .

RUN npm install --save @types/lodash@4.17.3 --legacy-peer-deps
RUN npx ng build -c staging

FROM nginx:stable-alpine
EXPOSE 80
COPY --from=build-step /app/nginx/conf.d /etc/nginx/conf.d
COPY --from=build-step /app/dist /usr/share/nginx/html