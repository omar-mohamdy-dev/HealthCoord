import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class StorageService {
  private readonly s3: AWS.S3;
  private readonly bucket: string;
  private readonly logger = new Logger(StorageService.name);

  constructor(private readonly config: ConfigService) {
    const endpoint = config.get<string>('AWS_S3_ENDPOINT');

    this.s3 = new AWS.S3({
      region: config.get<string>('AWS_REGION', 'us-east-1'),
      accessKeyId: config.get<string>('AWS_ACCESS_KEY_ID'),
      secretAccessKey: config.get<string>('AWS_SECRET_ACCESS_KEY'),
      ...(endpoint ? { endpoint, s3ForcePathStyle: true } : {}),
    });

    this.bucket = config.get<string>('AWS_S3_BUCKET', 'healthcoord-documents');
  }

  async upload(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    folder: string = 'documents',
  ): Promise<{ key: string; bucket: string; url: string }> {
    const ext = originalName.split('.').pop();
    const key = `${folder}/${uuidv4()}.${ext}`;

    await this.s3
      .putObject({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
        ServerSideEncryption: 'AES256',
        Metadata: {
          originalName: encodeURIComponent(originalName),
        },
      })
      .promise();

    this.logger.log(`File uploaded: ${key}`);

    return {
      key,
      bucket: this.bucket,
      url: `s3://${this.bucket}/${key}`,
    };
  }

  async getSignedUrl(key: string, expiresInSeconds = 3600): Promise<string> {
    return this.s3.getSignedUrlPromise('getObject', {
      Bucket: this.bucket,
      Key: key,
      Expires: expiresInSeconds,
    });
  }

  async delete(key: string): Promise<void> {
    await this.s3
      .deleteObject({ Bucket: this.bucket, Key: key })
      .promise();
    this.logger.log(`File deleted: ${key}`);
  }
}
