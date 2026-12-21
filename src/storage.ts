import * as fs from "fs/promises";

// Contract: any file source needs to implement this method
export interface StorageProvider {
  readFile(filePath: string): Promise<string>;
}

// Implementation 1: reading from the local disk
export class LocalStorageProvider implements StorageProvider {
  async readFile(filePath: string): Promise<string> {
    return fs.readFile(filePath, "utf-8");
  }
}