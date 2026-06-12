import { S3Storage } from 'coze-coding-dev-sdk';

async function main() {
  const s3 = new S3Storage();
  
  // 从URL下载并上传
  const imageUrl = 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2Fimage_20260612160007774.png&nonce=fc5cffd3-fd02-4087-9f25-b3c11f63c854&project_id=7650336196861886498&sign=07fa0f6212873ec85d56e8fa8463c7bc52a26d84dea0a94df6fc5aa89f5422f4';
  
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
  console.log('Hero Image URL:', url);
}

main().catch(console.error);
