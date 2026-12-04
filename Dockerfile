FROM node:22-alpine

WORKDIR /app

COPY . .

ENV PORT=3000

RUN npm install && npm run build

EXPOSE 3000

CMD ["npm", "start"]

#cache
#multistage build
#