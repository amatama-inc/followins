import { ParseResult } from '@/utils/instagramParser';
import { obfuscate } from '@/utils/crypto';

export interface DemoDataset {
  result: ParseResult;
  newUnfollowers: string[];
  kutuLoncat: string[];
}

export const createDemoDataset = (): DemoDataset => {
  const result: ParseResult = {
    ownerUsername: "demo_user",
    unfollowers: Array.from({ length: 42 }).map((_, i) => obfuscate(`unfollower_user_${i}`)),
    fans: Array.from({ length: 128 }).map((_, i) => obfuscate(`fan_user_${i}`)),
    mutuals: Array.from({ length: 350 }).map((_, i) => obfuscate(`mutual_user_${i}`)),
    totalUnfollowersCount: 42,
    totalFansCount: 128,
    totalMutualsCount: 350,
    oldestFollowers: [
      { username: obfuscate("selenagomez"), timestamp: 1546300800 },
      { username: obfuscate("taylorswift"), timestamp: 1548979200 },
      { username: obfuscate("zendaya"), timestamp: 1551398400 },
      { username: obfuscate("tomholland"), timestamp: 1554076800 },
      { username: obfuscate("chrishemsworth"), timestamp: 1556668800 }
    ],
    pendingRequests: [
      { username: obfuscate("private_user_1"), timestamp: 1672531200 },
      { username: obfuscate("secret_account"), timestamp: 1675209600 },
      { username: obfuscate("hidden_profile"), timestamp: 1677628800 }
    ],
    followersCount: 478,
    followingCount: 392,
    timeline: [
      { date: "2023-01", followers: 12, following: 5 },
      { date: "2023-02", followers: 18, following: 8 },
      { date: "2023-03", followers: 25, following: 12 },
      { date: "2023-04", followers: 40, following: 20 },
      { date: "2023-05", followers: 35, following: 15 },
      { date: "2023-06", followers: 55, following: 30 }
    ],
    cohortData: [
      { year: "2020", fans: 5, mutuals: 50, unfollowers: 10 },
      { year: "2021", fans: 15, mutuals: 80, unfollowers: 15 },
      { year: "2022", fans: 45, mutuals: 120, unfollowers: 12 },
      { year: "2023", fans: 63, mutuals: 100, unfollowers: 5 }
    ],
    mutualStats: { youFirst: 120, themFirst: 180, sameDay: 50 },
    seasonalityData: [
      { month: "Jan", followers: 45 },
      { month: "Feb", followers: 52 },
      { month: "Mar", followers: 68 },
      { month: "Apr", followers: 80 },
      { month: "Mei", followers: 75 },
      { month: "Jun", followers: 90 },
      { month: "Jul", followers: 85 },
      { month: "Agu", followers: 110 },
      { month: "Sep", followers: 95 },
      { month: "Okt", followers: 70 },
      { month: "Nov", followers: 60 },
      { month: "Des", followers: 105 }
    ]
  };

  const newUnfollowers = [
    "unfollower_user_0",
    "unfollower_user_1",
    "unfollower_user_2",
    "unfollower_user_3",
  ].map(obfuscate);

  const kutuLoncat = [
    "unfollower_user_1",
    "unfollower_user_3",
  ].map(obfuscate);

  return { result, newUnfollowers, kutuLoncat };
};
