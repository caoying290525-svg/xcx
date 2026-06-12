import { Controller, Get, Query } from '@nestjs/common';
import * as mammoth from 'mammoth';
import * as path from 'path';

@Controller('document')
export class DocumentController {
  @Get('read-local')
  async readLocalDocument(@Query('filename') filename: string) {
    try {
      console.log('[DocumentController] Reading local document:', filename);
      
      const filePath = path.join('/workspace/projects/assets', filename);
      console.log('[DocumentController] File path:', filePath);
      
      const result = await mammoth.extractRawText({ path: filePath });
      const text = result.value;
      
      console.log('[DocumentController] Extracted text length:', text.length);
      
      return {
        code: 0,
        msg: 'success',
        data: {
          content: text,
        }
      };
    } catch (error) {
      console.error('[DocumentController] Error reading document:', error);
      return {
        code: -1,
        msg: error.message || 'Failed to read document',
        data: null
      };
    }
  }

  @Get('read')
  async readDocument(@Query('url') url: string) {
    return {
      code: -1,
      msg: 'Please use /api/document/read-local endpoint with filename parameter',
      data: null
    };
  }
}
