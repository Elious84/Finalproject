FROM node:22-alpine
WORKDIR /e2e
RUN apk add --no-cache chromium \
    && npm install --no-audit --no-fund --ignore-scripts @playwright/test@1.56.1
COPY . .
CMD ["node_modules/.bin/playwright", "test", "--reporter=list", "--workers=1"]
