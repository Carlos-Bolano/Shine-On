const { PNG } = require("pngjs");
const fs = require("fs");
const path = require("path");

const WIDTH = 256;
const HEIGHT = 256;

const PRESETS = [
  { name: "grain-light", alpha: 25 },
  { name: "grain-medium", alpha: 50 },
  { name: "grain-high", alpha: 75 },
];

const outDir = path.join(__dirname, "..", "src", "assets");
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

for (const preset of PRESETS) {
  const png = new PNG({ width: WIDTH, height: HEIGHT });

  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const idx = (WIDTH * y + x) << 2;
      const val = Math.random() * 255;
      png.data[idx] = val;
      png.data[idx + 1] = val;
      png.data[idx + 2] = val;
      png.data[idx + 3] = preset.alpha;
    }
  }

  const outPath = path.join(outDir, `${preset.name}.png`);
  const buffer = PNG.sync.write(png);
  fs.writeFileSync(outPath, buffer);
  console.log(`Generated: ${outPath} (alpha=${preset.alpha})`);
}

console.log("Done!");
