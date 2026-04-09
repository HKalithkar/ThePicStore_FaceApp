import AWS from "aws-sdk"

const awsConfig = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
}

export const rekognition = new AWS.Rekognition(awsConfig)
export const s3 = new AWS.S3(awsConfig)
export const ses = new AWS.SES(awsConfig)
export const sns = new AWS.SNS(awsConfig)