// On Render, `npm install` in backend/ also builds the React frontend,
// so this one service serves both the API and the website.
// Locally (no RENDER variable) this does nothing.
const { execSync } = require("child_process");
const path = require("path");

if (!process.env.RENDER) process.exit(0);

const frontend = path.join(__dirname, "..", "..", "frontend");
execSync("npm ci --include=dev && npm run build", { cwd: frontend, stdio: "inherit" });
