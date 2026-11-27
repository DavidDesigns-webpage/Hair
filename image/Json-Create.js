const fs = require("fs");

const files = fs.readdirSync("./images").filter(f => /\.(jpe?g|png|webp)$/i.test(f));

fs.writeFileSync("images/gallery.json", JSON.stringify(files, null, 2));

console.log("gallery.json created!");