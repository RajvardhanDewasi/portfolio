import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
export const output = join(tmpdir(), "rajvardhan-portfolio-qa") + "/";
mkdirSync(output, { recursive: true });
