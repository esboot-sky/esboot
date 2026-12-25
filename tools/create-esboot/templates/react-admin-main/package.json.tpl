{
  "name": "esboot-react-sp",
  "version": "1.0.0",
  "description": "",
  "author": "Roc",
  "license": "ISC",
  "main": "index.js",
  "scripts": {
    "dev": "esboot dev",
    "build": "esboot build",
    "esboot": "esboot",
    "test": "esboot vitest run",
    "postinstall": "esboot prepare"
  },
  "dependencies": {
    "@ant-design/cssinjs": "^2.2.0",
    "@ant-design/icons": "^6.3.4",
    "@dz-web/antd-pro-components": "^3.0.13",
    "@dz-web/axios": "^0.0.6",
    "@dz-web/axios-middlewares": "^1.3.0",
    "@dz-web/cache": "^2.0.0",
    "@dz-web/esboot-browser": "^4.4.7",
    "@dz-web/esboot-browser-react": "^4.4.7",
    "@loadable/component": "^5.16.7",
    "@tanstack/react-query": "^5.108.9",
    "ahooks": "^3.11.0",
    "antd": "^6.7.4",
    "axios": "^1.23.0",
    "crypto-js": "^4.2.0",
    "dayjs": "^1.11.23",
    "lodash-es": "^4.18.1",
    "qiankun": "^2.10.16",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-hook-form": "^7.94.0",
    "react-intl": "^13.0.0",
    "react-router-dom": "^7.18.8",
    "zustand": "^5.1.1"
  },
  "devDependencies": {
    "@dz-web/esboot": "^4.4.7",
    "@dz-web/esboot-bundler-vite": "^4.4.7",
    "@dz-web/esboot-plugin-vitest": "^4.4.7",
    "@types/loadable__component": "^5.13.10",
    "@types/lodash-es": "^4.17.12",
    "@types/node": "^24.19.5",
    "@types/react": "19.3.4",
    "@types/react-dom": "^19.3.0",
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
      "last 1 chrome version"
    ],
    "production": [
      "Chrome >= 111"
    ]
  },
  "esbootTemplateGitHash": "2a857bedc89451f96dd45ba630f08312586267b2"
}
