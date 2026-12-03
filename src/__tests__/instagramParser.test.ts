import { describe, it, expect } from 'vitest';
import JSZip from 'jszip';
import { parseInstagramZip, ZipParseError } from '@/utils/instagramParser';
import { deobfuscate } from '@/utils/crypto';
import { computeHistoricalDiff } from '@/hooks/useZipAnalysis';

describe('UT-02: instagramParser.ts & O(N) diffing', () => {
  it('computes unfollowers, fans, mutuals and ignores following_hashtags.json', async () => {
    const zip = new JSZip();
    zip.file(
      'connections/followers_and_following/followers_1.json',
      JSON.stringify([
        {
          string_list_data: [
            { value: 'alice', timestamp: 1700000000 },
            { value: 'bob', timestamp: 1700100000 },
          ],
        },
      ])
    );
    zip.file(
      'connections/followers_and_following/following.json',
      JSON.stringify({
        relationships_following: [
          {
            string_list_data: [
              { value: 'alice', timestamp: 1700000500 },
              { value: 'charlie', timestamp: 1700200000 },
            ],
          },
        ],
      })
    );
    zip.file(
      'connections/followers_and_following/following_hashtags.json',
      JSON.stringify([
        { string_list_data: [{ value: 'should_be_ignored', timestamp: 1700000000 }] },
      ])
    );

    const buffer = await zip.generateAsync({ type: 'uint8array' });
    const res = await parseInstagramZip(buffer, 'instagram-owner_test-2026-12-03.zip');

    expect(res.ownerUsername).toBe('owner_test');
    expect(res.unfollowers.map(deobfuscate)).toEqual(['charlie']);
    expect(res.fans.map(deobfuscate)).toEqual(['bob']);
    expect(res.mutuals.map(deobfuscate)).toEqual(['alice']);
    expect(res.followersCount).toBe(2);
    expect(res.followingCount).toBe(2);
    expect(res.mutualStats.sameDay).toBe(1);
  });

  it('throws INVALID_FORMAT_HTML when ZIP contains HTML files without JSON', async () => {
    const zip = new JSZip();
    zip.file('connections/followers_and_following/followers_1.html', '<html><body>alice</body></html>');
    zip.file('connections/followers_and_following/following.html', '<html><body>bob</body></html>');

    const buffer = await zip.generateAsync({ type: 'uint8array' });
    await expect(parseInstagramZip(buffer, 'instagram-html_user-2026-12-03.zip')).rejects.toThrow(ZipParseError);

    try {
      await parseInstagramZip(buffer, 'instagram-html_user-2026-12-03.zip');
    } catch (err) {
      expect(err).toBeInstanceOf(ZipParseError);
      expect((err as ZipParseError).code).toBe('INVALID_FORMAT_HTML');
    }
  });

  it('throws ZIP_BOMB_DETECTED when declared uncompressed size exceeds 500 MB', async () => {
    const zip = new JSZip();
    zip.file('connections/followers_and_following/followers_1.json', '[]');
    const buffer = await zip.generateAsync({ type: 'uint8array' });

    // Patch JSZip.prototype.loadAsync entry metadata to simulate a >500MB zip bomb safely without allocating 500MB RAM
    const origLoadAsync = JSZip.prototype.loadAsync;
    JSZip.prototype.loadAsync = async function (...args: Parameters<typeof origLoadAsync>) {
      const loaded = await origLoadAsync.apply(this, args);
      loaded.forEach((_path, entry) => {
        (entry as unknown as { _data: { uncompressedSize: number } })._data = {
          uncompressedSize: 600 * 1024 * 1024,
        };
      });
      return loaded;
    };

    try {
      await expect(parseInstagramZip(buffer, 'bomb.zip')).rejects.toMatchObject({
        code: 'ZIP_BOMB_DETECTED',
      });
    } finally {
      JSZip.prototype.loadAsync = origLoadAsync;
    }
  });

  it('computes newUnfollowers and kutuLoncat in O(N) using Set diffing', () => {
    const prev = {
      unfollowers: ['u1', 'u2'],
      fans: ['f1'],
      mutuals: ['m1', 'm2'],
    };
    const currentUnf = ['u1', 'u2', 'm1', 'brand_new'];
    const diff = computeHistoricalDiff(currentUnf, prev);

    expect(diff.isFirstScan).toBe(false);
    expect(diff.newUnfollowers).toEqual(['m1', 'brand_new']);
    expect(diff.kutuLoncat).toEqual(['m1']);
  });
});
