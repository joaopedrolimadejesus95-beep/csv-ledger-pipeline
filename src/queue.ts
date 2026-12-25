import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

export class SQSQueue {
  private client: SQSClient;
  constructor(clientConfig?: ConstructorParameters<typeof SQSClient>[0]) {
    this.client = new SQSClient(clientConfig ?? {});
  }
  async sendMessage(queueUrl: string, payload: unknown): Promise<void> {
    const command = new SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify(payload),
    });

    await this.client.send(command);
  }
}