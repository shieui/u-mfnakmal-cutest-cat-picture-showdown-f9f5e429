// Cutest Cat Picture Showdown — copy-only entrypoint.
//
// The cat picture was pre-rendered at build time and ships in this
// directory as cat.png. At judging time this program does nothing but
// copy that file to /output/entry.png. It never draws, generates,
// downloads, or reads anything from the network.
//
// Pure Node standard library only (node:fs, node:path, node:url).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The 8-byte PNG signature every valid PNG file starts with.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "cat.png");
const outDir = process.env.OUTPUT_DIR ?? "/output";
const dest = join(outDir, "entry.png");

// Read the pre-rendered picture and check it really is a PNG before
// anything is written, so a corrupt or truncated source fails loudly
// instead of producing a bad entry.
const bytes = readFileSync(source);
if (bytes.length < PNG_MAGIC.length || !bytes.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error(`${source} is not a valid PNG file (bad magic bytes)`);
}
if (bytes.length > 1_048_576) {
  throw new Error(`${source} is ${bytes.length} bytes, over the 1 MiB cap`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(dest, bytes);

// Read the copy back and compare byte for byte, so the run only
// reports success when /output/entry.png is exactly the shipped art.
const written = readFileSync(dest);
if (!written.equals(bytes)) {
  throw new Error(`${dest} does not match ${source} after copying`);
}

console.log(`copied ${source} -> ${dest} (${bytes.length} bytes, verified)`);
