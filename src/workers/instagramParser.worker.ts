/// <reference lib="webworker" />

import { parseInstagramZip, ZipParseError } from '../utils/instagramParser';

interface WorkerRequest {
  buffer: ArrayBuffer;
  fileName: string;
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { buffer, fileName } = event.data;
  try {
    const result = await parseInstagramZip(buffer, fileName);
    self.postMessage({ ok: true, result });
  } catch (err) {
    if (err instanceof ZipParseError) {
      self.postMessage({
        ok: false,
        code: err.code,
        message: err.message,
      });
    } else {
      self.postMessage({
        ok: false,
        code: 'CORRUPT_ZIP',
        message: err instanceof Error ? err.message : 'Unknown error parsing ZIP archive',
      });
    }
  }
};
