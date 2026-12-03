import JSZip from 'jszip';
import { obfuscate } from './crypto';

export type ZipParseErrorCode = 'INVALID_FORMAT_HTML' | 'ZIP_BOMB_DETECTED' | 'CORRUPT_ZIP';

export class ZipParseError extends Error {
  readonly code: ZipParseErrorCode;

  constructor(code: ZipParseErrorCode, message: string) {
    super(message);
    this.name = 'ZipParseError';
    this.code = code;
  }
}

export const MAX_UNCOMPRESSED_BYTES = 500 * 1024 * 1024; // 500 MB Anti-Zip Bomb guard

export interface ParseResult {
  unfollowers: string[];
  fans: string[];
  mutuals: string[];
  totalUnfollowersCount: number;
  totalFansCount: number;
  totalMutualsCount: number;
  followersCount: number;
  followingCount: number;
  timeline: { date: string, followers: number, following: number }[];
  cohortData: { year: string, fans: number, mutuals: number, unfollowers: number }[];
  mutualStats: { youFirst: number, themFirst: number, sameDay: number };
  seasonalityData: { month: string, followers: number }[];
  ownerUsername?: string;
  oldestFollowers: { username: string; timestamp: number }[];
  pendingRequests: { username: string; timestamp: number }[];
}

// Extract usernames and timestamps robustly from variable Instagram JSON structures
const extractUsersWithTime = (data: unknown): { username: string, timestamp: number }[] => {
  const users: { username: string, timestamp: number }[] = [];

  const traverse = (obj: unknown) => {
    if (obj == null) return;
    if (Array.isArray(obj)) {
      obj.forEach(traverse);
    } else if (typeof obj === 'object') {
      const record = obj as Record<string, unknown>;
      if (Array.isArray(record.string_list_data)) {
        const title = typeof record.title === 'string' ? record.title : "";
        record.string_list_data.forEach((rawItem: unknown) => {
          const item = (rawItem && typeof rawItem === 'object') ? rawItem as Record<string, unknown> : {};
          let val = typeof item.value === 'string' ? item.value : "";

          if (!val && title) {
            val = title;
          } else if (!val && typeof item.href === 'string') {
            val = item.href.replace(/\/$/, '').split('/').pop() || "";
          }

          if (val && typeof val === 'string') {
            users.push({
              username: val.toLowerCase().trim(),
              timestamp: typeof item.timestamp === 'number' ? item.timestamp : 0
            });
          }
        });
      }
      Object.values(record).forEach(traverse);
    }
  };

  traverse(data);
  return users;
};

const getEntryUncompressedSize = (entry: JSZip.JSZipObject): number => {
  const internal = entry as unknown as { _data?: { uncompressedSize?: number } };
  const size = internal._data?.uncompressedSize;
  return typeof size === 'number' && Number.isFinite(size) && size > 0 ? size : 0;
};

export const parseInstagramZip = async (
  file: File | ArrayBuffer | Uint8Array,
  fileNameHint?: string
): Promise<ParseResult> => {
  const zip = new JSZip();
  let loadedZip: JSZip;
  try {
    loadedZip = await zip.loadAsync(file);
  } catch {
    throw new ZipParseError('CORRUPT_ZIP', 'Unable to open ZIP archive. File may be corrupted.');
  }

  // Pre-scan entries for Anti-Zip Bomb guard & HTML-vs-JSON detection
  let declaredTotalBytes = 0;
  let hasJsonConnectionFiles = false;
  let hasHtmlConnectionFiles = false;

  loadedZip.forEach((relativePath, fileData) => {
    if (fileData.dir) return;
    declaredTotalBytes += getEntryUncompressedSize(fileData);
    const lowerPath = relativePath.toLowerCase();
    const baseName = lowerPath.split('/').pop() || lowerPath.split('\\').pop() || '';
    if (baseName.match(/^followers(_\d+)?\.json$/) || baseName.match(/^following\.json$/)) {
      hasJsonConnectionFiles = true;
    } else if (baseName.match(/^followers(_\d+)?\.html?$/) || baseName.match(/^following\.html?$/)) {
      hasHtmlConnectionFiles = true;
    }
  });

  if (declaredTotalBytes > MAX_UNCOMPRESSED_BYTES) {
    throw new ZipParseError(
      'ZIP_BOMB_DETECTED',
      `Uncompressed archive size exceeds maximum safe limit (${MAX_UNCOMPRESSED_BYTES / (1024 * 1024)} MB).`
    );
  }

  if (!hasJsonConnectionFiles && hasHtmlConnectionFiles) {
    throw new ZipParseError(
      'INVALID_FORMAT_HTML',
      'Instagram HTML export detected. Please download your archive in JSON format.'
    );
  }

  const followersSet = new Set<string>();
  const followingSet = new Set<string>();
  const followersList: { username: string, timestamp: number }[] = [];
  const followingList: { username: string, timestamp: number }[] = [];
  const pendingRequestsList: { username: string, timestamp: number }[] = [];
  let ownerUsername = "";
  let extractedTotalBytes = 0;

  const readSafeString = async (fileData: JSZip.JSZipObject): Promise<string> => {
    const content = await fileData.async('string');
    extractedTotalBytes += content.length;
    if (extractedTotalBytes > MAX_UNCOMPRESSED_BYTES) {
      throw new ZipParseError(
        'ZIP_BOMB_DETECTED',
        `Uncompressed content exceeds maximum safe limit (${MAX_UNCOMPRESSED_BYTES / (1024 * 1024)} MB).`
      );
    }
    return content;
  };

  const processFile = async (relativePath: string, fileData: JSZip.JSZipObject) => {
    const lowerPath = relativePath.toLowerCase();
    const fileName = lowerPath.split('/').pop() || lowerPath.split('\\').pop() || '';

    // Strict Regex: only followers_*.json and following.json
    if (fileName.match(/^followers(_\d+)?\.json$/)) {
      const content = await readSafeString(fileData);
      try {
        const json = JSON.parse(content);
        extractUsersWithTime(json).forEach(u => {
          followersSet.add(u.username);
          followersList.push(u);
        });
      } catch (e) {
        if (e instanceof ZipParseError) throw e;
        console.error("Error parsing follower json", e);
      }
    } else if (fileName.match(/^following\.json$/)) {
      const content = await readSafeString(fileData);
      try {
        const json = JSON.parse(content);
        extractUsersWithTime(json).forEach(u => {
          followingSet.add(u.username);
          followingList.push(u);
        });
      } catch (e) {
        if (e instanceof ZipParseError) throw e;
        console.error("Error parsing following json", e);
      }
    } else if (fileName === 'personal_information.json' || fileName === 'profile_information.json' || fileName === 'account_information.json') {
      try {
        const content = await readSafeString(fileData);
        const match1 = content.match(/"Username"\s*:\s*\{[^}]*"value"\s*:\s*"([^"]+)"/i);
        const match2 = content.match(/"username"\s*:\s*"([^"]+)"/i);
        if (match1 && match1[1]) {
          ownerUsername = match1[1];
        } else if (match2 && match2[1]) {
          ownerUsername = match2[1];
        }
      } catch (e) {
        if (e instanceof ZipParseError) throw e;
        console.error("Error parsing profile info", e);
      }
    } else if (fileName.match(/^(pending|recent)_follow_requests\.json$/)) {
      try {
        const content = await readSafeString(fileData);
        const json = JSON.parse(content);
        extractUsersWithTime(json).forEach(u => {
          pendingRequestsList.push(u);
        });
      } catch (e) {
        if (e instanceof ZipParseError) throw e;
        console.error("Error parsing pending follow requests", e);
      }
    }
  };

  const promises: Promise<void>[] = [];
  loadedZip.forEach((relativePath, fileData) => {
    if (!fileData.dir) {
      promises.push(processFile(relativePath, fileData));
    }
  });

  await Promise.all(promises);

  const unfollowers = Array.from(followingSet).filter(u => !followersSet.has(u));
  const fans = Array.from(followersSet).filter(u => !followingSet.has(u));
  const mutuals = Array.from(followingSet).filter(u => followersSet.has(u));

  const monthlyData: Record<string, { followers: number, following: number }> = {};

  const processList = (list: { username: string, timestamp: number }[], type: 'followers' | 'following') => {
    list.forEach(item => {
      if (!item.timestamp) return;
      const date = new Date(item.timestamp * 1000);
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyData[monthStr]) {
        monthlyData[monthStr] = { followers: 0, following: 0 };
      }
      monthlyData[monthStr][type]++;
    });
  };

  processList(followersList, 'followers');
  processList(followingList, 'following');

  const timeline = Object.keys(monthlyData)
    .sort()
    .map(month => ({
      date: month,
      followers: monthlyData[month].followers,
      following: monthlyData[month].following
    }));

  // 1. Cohort Data (Fans vs Mutuals vs Unfollowers by Year)
  const cohortMap: Record<string, { fans: number, mutuals: number, unfollowers: number }> = {};

  followersList.forEach(f => {
    if (!f.timestamp) return;
    const year = new Date(f.timestamp * 1000).getFullYear().toString();
    if (!cohortMap[year]) cohortMap[year] = { fans: 0, mutuals: 0, unfollowers: 0 };
    if (followingSet.has(f.username)) {
      cohortMap[year].mutuals++;
    } else {
      cohortMap[year].fans++;
    }
  });

  followingList.forEach(f => {
    if (!f.timestamp) return;
    if (!followersSet.has(f.username)) {
      const year = new Date(f.timestamp * 1000).getFullYear().toString();
      if (!cohortMap[year]) cohortMap[year] = { fans: 0, mutuals: 0, unfollowers: 0 };
      cohortMap[year].unfollowers++;
    }
  });

  const cohortData = Object.keys(cohortMap).sort().map(year => ({
    year,
    fans: cohortMap[year].fans,
    mutuals: cohortMap[year].mutuals,
    unfollowers: cohortMap[year].unfollowers
  }));

  // 2. Who Followed First (Mutuals)
  let youFirst = 0;
  let themFirst = 0;
  let sameDay = 0;
  const followerTimeMap = new Map<string, number>();
  followersList.forEach(f => followerTimeMap.set(f.username, f.timestamp));
  const followingTimeMap = new Map<string, number>();
  followingList.forEach(f => followingTimeMap.set(f.username, f.timestamp));

  mutuals.forEach(username => {
    const followedMeAt = followerTimeMap.get(username) || 0;
    const iFollowedAt = followingTimeMap.get(username) || 0;
    if (followedMeAt === 0 || iFollowedAt === 0) return;

    const diff = iFollowedAt - followedMeAt;
    if (Math.abs(diff) <= 86400) {
      sameDay++;
    } else if (iFollowedAt < followedMeAt) {
      youFirst++;
    } else {
      themFirst++;
    }
  });
  const mutualStats = { youFirst, themFirst, sameDay };

  // 3. Seasonality
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const seasonalityMap: Record<string, number> = {};
  months.forEach(m => seasonalityMap[m] = 0);
  followersList.forEach(f => {
    if (!f.timestamp) return;
    const monthIndex = new Date(f.timestamp * 1000).getMonth();
    seasonalityMap[months[monthIndex]]++;
  });
  const seasonalityData = months.map(month => ({
    month,
    followers: seasonalityMap[month]
  }));

  const resolvedName = fileNameHint || (file instanceof File ? file.name : '');
  if (!ownerUsername && resolvedName) {
    const match = resolvedName.match(/^instagram-([^-]+)-/i);
    if (match && match[1]) {
      ownerUsername = match[1];
    } else {
      const altMatch = resolvedName.match(/^([a-zA-Z0-9_.]+)_20[0-9]{2}/);
      if (altMatch && altMatch[1]) {
        ownerUsername = altMatch[1];
      }
    }
  }

  const oldestFollowers = [...followersList]
    .filter(f => f.timestamp > 0)
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(0, 10)
    .map(f => ({ username: obfuscate(f.username), timestamp: f.timestamp }));

  return {
    unfollowers: unfollowers.map(obfuscate),
    fans: fans.map(obfuscate),
    mutuals: mutuals.map(obfuscate),
    totalUnfollowersCount: unfollowers.length,
    totalFansCount: fans.length,
    totalMutualsCount: mutuals.length,
    followersCount: followersSet.size,
    followingCount: followingSet.size,
    timeline,
    cohortData,
    mutualStats,
    seasonalityData,
    ownerUsername,
    oldestFollowers,
    pendingRequests: pendingRequestsList.map(f => ({ username: obfuscate(f.username), timestamp: f.timestamp }))
  };
};
