import { parseInstagramZip, ParseResult, ZipParseError, ZipParseErrorCode } from './instagramParser';

interface WorkerSuccessResponse {
  ok: true;
  result: ParseResult;
}

interface WorkerErrorResponse {
  ok: false;
  code: ZipParseErrorCode;
  message: string;
}

type WorkerResponse = WorkerSuccessResponse | WorkerErrorResponse;

/**
 * Parses an Instagram ZIP archive inside a Dedicated Web Worker to keep the UI
 * smooth (60 FPS) even on 4 GB RAM mobile devices with 50-100 MB archives.
 * Gracefully falls back to main-thread parsing if Web Workers are unavailable.
 */
export const parseInstagramZipInWorker = async (file: File): Promise<ParseResult> => {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return parseInstagramZip(file);
  }

  let worker: Worker;
  try {
    worker = new Worker(new URL('../workers/instagramParser.worker.ts', import.meta.url), {
      type: 'module',
    });
  } catch {
    return parseInstagramZip(file);
  }

  try {
    const buffer = await file.arrayBuffer();
    return await new Promise<ParseResult>((resolve, reject) => {
      worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const data = event.data;
        worker.terminate();
        if (data.ok) {
          resolve(data.result);
        } else {
          reject(new ZipParseError(data.code, data.message));
        }
      };

      worker.onerror = () => {
        worker.terminate();
        // Fallback to main thread if worker runtime fails to load
        parseInstagramZip(file).then(resolve).catch(reject);
      };

      worker.postMessage({ buffer, fileName: file.name }, [buffer]);
    });
  } catch (err) {
    worker.terminate();
    if (err instanceof ZipParseError) {
      throw err;
    }
    return parseInstagramZip(file);
  }
};
