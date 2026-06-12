import { S3Storage } from 'coze-coding-dev-sdk';

async function main() {
  const s3 = new S3Storage();
  
  const imageUrl = 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2Fimage_20260612160703639.png&nonce=45483559-b50a-4596-9dfb-4fc37f2cf7e7&project_id=7650336196861886498&sign=06b8daa8bcf25dbf4dd477b3a9159ab4fed65eb09cc601f4becec8c1b08f1532';
  
  console.log('Uploading from URL...');
  const actualKey = await s3.uploadFromUrl({
    url: imageUrl,
    timeout: 30000
  });
  
  console.log('Upload successful, actual key:', actualKey);
  
  const url = await s3.generatePresignedUrl({ 
    key: actualKey, 
    expireTime: 2592000
  });
  console.log('New Intro Image URL:', url);
}

main().catch(console.error);
