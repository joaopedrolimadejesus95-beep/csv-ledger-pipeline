import * as fs from "fs/promises";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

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

// Implementation 2: reading from an AWS S3 bucket (or LocalStack)
export class S3StorageProvider implements StorageProvider {
  private client: S3Client;
  private bucketName: string;

  constructor(bucketName: string, clientConfig?: ConstructorParameters<typeof S3Client>[0]) {
    this.bucketName = bucketName;
    this.client = new S3Client(clientConfig ?? {});
  }

  async readFile(fileKey: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: fileKey,
    });

    const response = await this.client.send(command);

    if (!response.Body) {
      throw new Error(`Empty response body for s3://${this.bucketName}/${fileKey}`);
    }

    // Converts the S3 stream directly into a UTF-8 string
    return response.Body.transformToString("utf-8");
  }
}