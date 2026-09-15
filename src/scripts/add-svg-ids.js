import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const INPUT = path.join(
  __dirname,
  "../assets/siteplan/Siteplan.svg"
);

const OUTPUT = path.join(
  __dirname,
  "../assets/siteplan/LOTS_WITH_ID.svg"
);

let svg = fs.readFileSync(INPUT, "utf8");

let counter = 1;

svg = svg.replace(/<path\b([^>]*?)\/>/g, (match, attrs) => {
  if (/id\s*=/.test(attrs)) {
    return match;
  }

  let id;

  if (counter === 13) {
    // LOT_013 -> LOT_12A
    id = "LOT_12A";
  } else if (counter > 13) {
    // Setelah 13, nomor mundur 1
    id = `LOT_${String(counter - 1).padStart(3, "0")}`;
  } else {
    // 1 - 12 tetap
    id = `LOT_${String(counter).padStart(3, "0")}`;
  }

  counter++;

  return `<path id="${id}"${attrs}/>`;
});

fs.writeFileSync(OUTPUT, svg);

console.log(`✅ ${counter - 1} polygon berhasil diberi ID.`);
console.log(`📄 Output : ${OUTPUT}`);