import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDirectory = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const postsFileName = "POSTS.json";

const sourcePath = join(botDirectory, postsFileName);
const destinationPath = join(outputDirectory, postsFileName);

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function assertPostsList(raw: string): void {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    fail(`POSTS.json is not valid JSON: ${detail}`);
  }
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !Array.isArray((parsed as { posts?: unknown }).posts)
  ) {
    fail("POSTS.json must be a JSON object with a posts array");
  }
}

mkdirSync(outputDirectory, { recursive: true });

try {
  assertPostsList(readFileSync(sourcePath, "utf8"));
  copyFileSync(sourcePath, destinationPath);
} catch (error) {
  const detail = error instanceof Error ? error.message : String(error);
  fail(`POSTS.json could not be copied from ${botDirectory}: ${detail}`);
}
