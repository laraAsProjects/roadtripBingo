// Writes public/icon.svg (app icon I-mini) from the drawings in public/art.js.
// The PNG icons (icon-192.png, icon-512.png) are screenshots of it (see README).
const fs = require("fs");
const path = require("path");
const art = require("../public/art.js");
const svg = art.logoMini().replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
fs.writeFileSync(path.join(__dirname, "..", "public", "icon.svg"), svg + "\n");
console.log("public/icon.svg written");
