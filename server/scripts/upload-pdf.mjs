import { S3Storage } from 'coze-coding-dev-sdk';

async function main() {
  const s3 = new S3Storage();
  
  // 使用用户提供的新URL
  const pdfUrl = 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E7%A0%94%E5%AD%A6%E6%89%8B%E5%86%8C_20260612163006371.pdf&nonce=3bcd7ad0-a044-4589-a14c-853c729b0159&project_id=7650336196861886498&sign=5ae7525fdf491002a6f041c50bc70fb89a0fdb308ca8a43abd86371f75ecb9b6';
  
  console.log('Uploading PDF from URL...');
  const actualKey = await s3.uploadFromUrl({
    url: pdfUrl,
    timeout: 60000
  });
  
  console.log('Upload successful, actual key:', actualKey);
  
  const url = await s3.generatePresignedUrl({ 
    key: actualKey, 
    expireTime: 2592000
  });
  console.log('PDF URL:', url);
}

main().catch(console.error);
