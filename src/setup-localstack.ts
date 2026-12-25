import * as fs from "fs/promises";
import * as path from "path";
import { S3Client, CreateBucketCommand, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  endpoint: "http://localhost:4566",
  region: "us-east-1",
  forcePathStyle: true,
  credentials: {
    accessKeyId: "test",
    secretAccessKey: "test",
  },
});

async function setup() {
  const bucketName = "ledger-bucket";
  const fileName = "transactions.csv";
  const filePath = path.join(__dirname, "../data", fileName);

  // 1. Cria o bucket no S3 local (ignora erro se já existir)
  try {
    await s3.send(new CreateBucketCommand({ Bucket: bucketName }));
    console.log(`Bucket "${bucketName}" created.`);
  } catch (err: any) {
    if (err.name === "BucketAlreadyOwnedByYou" || err.name === "BucketAlreadyExists") {
      console.log(`Bucket "${bucketName}" already exists.`);
    } else {
      throw err;
    }
  }

  // 2. Lê o CSV local e faz upload para o bucket
  const fileContent = await fs.readFile(filePath, "utf-8");
  await s3.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: fileName,
      Body: fileContent,
      ContentType: "text/csv",
    })
  );

  console.log(`Uploaded "${fileName}" to s3://${bucketName}/${fileName}`);
}

setup().catch(console.error);