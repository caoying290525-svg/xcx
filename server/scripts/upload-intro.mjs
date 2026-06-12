import { S3Storage } from 'coze-coding-dev-sdk';

async function main() {
  const s3 = new S3Storage();
  
  // 从URL下载并上传
  const imageUrl = 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E5%BC%95%E8%A8%80.png&nonce=f0771deb-2da8-4f47-a8ab-970c43242dea&project_id=7650336196861886498&sign=8613b83563fced1b70d0448a88aceccc40e646ddb436e8eb60f54408e61b1d30';
  
  console.log('Uploading from URL...');
  const actualKey = await s3.uploadFromUrl({
    url: imageUrl,
    timeout: 30000
  });
  
  console.log('Upload successful, actual key:', actualKey);
  
  // 生成预签名 URL
  const url = await s3.generatePresignedUrl({ 
    key: actualKey, 
    expireTime: 2592000 // 30天（秒）
  });
  console.log('Intro Image URL:', url);
}

main().catch(console.error);
