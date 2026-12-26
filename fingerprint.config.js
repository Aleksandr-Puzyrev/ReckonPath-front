/** @type {import('expo/fingerprint').Config} */
const config = {
  // npm scripts do not change the native build, and a new one must not cut released builds off from updates (npm-скрипты не меняют нативную сборку, и новый скрипт не должен лишать выпущенные сборки обновлений).
  sourceSkips: ["PackageJsonScriptsAll"],
};

module.exports = config;
