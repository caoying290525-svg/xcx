import { S3Storage } from 'coze-coding-dev-sdk';
import fs from 'fs';

async function main() {
  const s3 = new S3Storage();
  const filePath = '/workspace/projects/assets/背景小程序.png';
  const buffer = fs.readFileSync(filePath);
  const fileName = `background_${Date.now()}.png`;
  
  // 使用 uploadFile 上传 - 注意返回的是实际存储的 key
  const actualKey = await s3.uploadFile({
    fileContent: buffer,
    fileName: fileName,
    contentType: 'image/png'
  });
  
  console.log('Upload successful, actual key:', actualKey);
  
  // 生成预签名 URL - 使用正确的参数格式
  const url = await s3.generatePresignedUrl({ 
    key: actualKey, 
    expireTime: 2592000 // 30天（秒）
  });
  console.log('Background URL:', url);
}

main().catch(console.error);
