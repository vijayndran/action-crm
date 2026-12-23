import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/** Raw provider payload storage (email/calendar bodies before normalization). */
export interface ArtifactStore {
  put(key: string, content: string): Promise<void>;
  get(key: string): Promise<string>;
}

export class LocalArtifactStore implements ArtifactStore {
  constructor(private readonly rootDir: string) {}

  private resolve(key: string): string {
    const root = path.resolve(this.rootDir);
    const resolved = path.resolve(root, key);
    if (resolved !== root && !resolved.startsWith(root + path.sep)) {
      throw new Error(`artifact key escapes root: ${key}`);
    }
    return resolved;
  }

  async put(key: string, content: string): Promise<void> {
    const target = this.resolve(key);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, content, "utf8");
  }

  async get(key: string): Promise<string> {
    return readFile(this.resolve(key), "utf8");
  }
}
