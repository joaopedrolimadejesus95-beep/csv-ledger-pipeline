import * as fs from "fs/promises";
import * as path from "path";
import { S3Client, CreateBucketCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import {
  SQSClient,
  CreateQueueCommand,
  GetQueueAttributesCommand,
} from "@aws-sdk/client-sqs";

const awsConfig = {
  endpoint: "http://localhost:4566",
  region: "us-east-1",
  credentials: {
    accessKeyId: "test",
    secretAccessKey: "test",
  },
};

const s3 = new S3Client({ ...awsConfig, forcePathStyle: true });
const sqs = new SQSClient(awsConfig);

async function setup() {
  const bucketName = "ledger-bucket";
  const fileName = "transactions.csv";
  const filePath = path.join(__dirname, "../data", fileName);

  // 1. Create S3 bucket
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

  // 2. Upload CSV file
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

  // 3. Create Dead Letter Queue (DLQ)
  const dlqResponse = await sqs.send(
    new CreateQueueCommand({ QueueName: "ledger-dlq" })
  );
  const dlqUrl = dlqResponse.QueueUrl!;
  console.log(`DLQ created: ${dlqUrl}`);

  const dlqAttrs = await sqs.send(
    new GetQueueAttributesCommand({
      QueueUrl: dlqUrl,
      AttributeNames: ["QueueArn"],
    })
  );
  const dlqArn = dlqAttrs.Attributes!.QueueArn!;

  // 4. Create main queue with RedrivePolicy pointing to DLQ
  const mainQueueResponse = await sqs.send(
    new CreateQueueCommand({
      QueueName: "ledger-queue",
      Attributes: {
        RedrivePolicy: JSON.stringify({
          deadLetterTargetArn: dlqArn,
          maxReceiveCount: "3",
        }),
      },
    })
  );
  console.log(`Main queue created: ${mainQueueResponse.QueueUrl}`);
}

setup().catch(console.error);