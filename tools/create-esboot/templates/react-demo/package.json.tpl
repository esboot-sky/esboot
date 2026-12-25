{
  "name": "esboot-react-demo",
  "description": "",
  "author": "Roc",
  "license": "ISC",
  "main": "index.js",
  "scripts": {
    "dev": "esboot dev",
    "build": "esboot build",
    "esboot": "esboot",
    "prepare": "esboot prepare"
  },
  "dependencies": {
    "@dz-web/esboot-browser": "^4.4.6",
    "react": "19.3.1",
    "react-dom": "19.3.1",
    "react-router": "^8.5.5"
  },
  "devDependencies": {
    "@dz-web/esboot": "^4.4.6",
    "@dz-web/esboot-bundler-vite": "^4.4.6",
    "@types/node": "24.19.5",
    "@types/react": "19.3.4",
    "@types/react-dom": "19.3.0",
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
      "last 1 chrome version"
    ]
  },
  "esbootTemplateGitHash": "0556f9e4f03a98c9d0306c7a2f805f40e468d479"
}
