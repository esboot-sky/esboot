{
  "name": "esboot-react-mp",
  "version": "1.0.0",
  "description": "",
  "author": "donghs <donghs@dztec.net>",
  "license": "ISC",
  "main": "index.js",
  "scripts": {
    "esboot": "esboot",
    "dev": "esboot dev",
    "dev:rspack": "cross-env ESBOOT_BUNDLER=rspack esboot dev",
    "build": "pnpm run build:rspack",
    "build:rspack": "cross-env ESBOOT_BUNDLER=rspack esboot build",
    "build:ci": "pnpm run test && pnpm run build",
    "test": "esboot vitest",
    "bridge-mock": "esboot mock:bridge",
    "prepare": "esboot prepare",
    "docs:dev": "esboot docs dev",
    "docs:build": "esboot docs build",
    "create-page": "esboot-react-mp-tools create-page"
  },
  "dependencies": {
    "@dz-web/axios": "^0.0.6",
    "@dz-web/axios-middlewares": "^1.3.0",
    "@dz-web/bridge": "^3.6.0",
    "@dz-web/cache": "^2.0.0",
    "@dz-web/esboot-browser": "^4.4.6",
    "@dz-web/esboot-browser-react": "^4.4.6",
    "@dz-web/o-orange": "^4.7.0",
    "@tanstack/react-query": "^5.108.9",
    "@tanstack/react-query-devtools": "^5.108.9",
    "@websaber/string-utils": "^1.0.0",
    "ahooks": "^3.11.0",
    "antd-mobile": "^5.43.0",
    "axios": "^1.23.0",
    "dayjs": "^1.11.23",
    "deepmerge": "^4.3.1",
    "eventemitter3": "^5.0.4",
    "lodash-es": "^4.18.1",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-fast-compare": "^3.2.4",
    "react-intl": "^13.0.0",
    "react-router": "^8.5.5",
    "rsuite": "^6.3.1",
    "zustand": "^5.1.1"
  },
  "devDependencies": {
    "@dz-web/esboot": "^4.4.6",
    "@dz-web/esboot-bundler-rspack": "^4.4.6",
    "@dz-web/esboot-bundler-vite": "^4.4.6",
    "@dz-web/esboot-plugin-vitest": "^4.4.6",
    "@dz-web/esboot-react-mp-tools": "file:./dev/tools",
    "@types/lodash-es": "^4.17.12",
    "@types/node": "^24.19.5",
    "@types/react": "19.3.4",
    "@types/react-dom": "^19.3.0",
    "cross-env": "^10.1.0",
    "eslint": "^10.17.0",
    "stylelint": "^18.3.0"
  },
  "lint-staged": {
    "*.{js,jsx,ts,tsx}": "eslint",
    "*.{scss,css}": "stylelint"
  },
  "stylelint": {
    "extends": [
      "./node_modules/.cache/esboot/stylelint"
    ]
  },
  "commitlint": {
    "extends": [
      "./node_modules/.cache/esboot/commitlint"
    ]
  },
  "prettier": "./node_modules/.cache/esboot/prettier",
  "browserslist": {
    "development": [
      "last 2 versions"
    ],
    "pc-native-production": [
      "Chrome >= 67"
    ],
    "pc-browser-production": [
      "Chrome >= 67"
    ],
    "mobile-native-production": [
      "ChromeAndroid >= 75",
      "ios_saf >= 12"
    ],
    "mobile-browser-production": [
      "ChromeAndroid >= 75",
      "ios_saf >= 12"
    ]
  },
  "volta": {
    "node": "24.18.0",
    "pnpm": "12.30.1"
  },
  "esbootTemplateGitHash": "33cb1fbc0229042e6f7a52869f1f524b97df2824"
}
