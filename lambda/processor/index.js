import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import sharp from "sharp";

const s3 = new S3Client({});

const PROCESSED_BUCKET = process.env.PROCESSED_BUCKET;

export const handler = async (event) => {
  try {
    const record = event.Records[0];
    const sourceBucket = record.s3.bucket.name;
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, " "));

    // Get original image
    const getObject = await s3.send(
      new GetObjectCommand({
        Bucket: sourceBucket,
        Key: key,
      }),
    );

    const imageBuffer = await streamToBuffer(getObject.Body);

    // Resize image
    const resizedImage = await sharp(imageBuffer)
      .resize(800)
      .jpeg({ quality: 80 })
      .toBuffer();

    // Upload resized image
    await s3.send(
      new PutObjectCommand({
        Bucket: PROCESSED_BUCKET,
        Key: `optimized-${key}`,
        Body: resizedImage,
        ContentType: "image/jpeg",
      }),
    );

    return { statusCode: 200 };
  } catch (error) {
    console.error(error);
    throw error;
  }
};

const streamToBuffer = async (stream) => {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on("data", (chunk) => chunks.push(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolve(Buffer.concat(chunks)));
  });
};
