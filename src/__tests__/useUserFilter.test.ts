import { describe, it, expect } from 'vitest';
import { filterAndSortUsers } from '@/hooks/useUserFilter';
import { obfuscate } from '@/utils/crypto';

describe('UT-03: useUserFilter (filterAndSortUsers)', () => {
  const users = ['charlie', 'alice', 'bob'].map(obfuscate);
  const labels: Record<string, string> = {
    [users[1]]: 'Teman', // alice
    [users[2]]: 'Unfollow', // bob
  };

  it('sorts ascending and descending accurately', () => {
    const asc = filterAndSortUsers({
      currentList: users,
      labels,
      labelFilter: 'all',
      searchQuery: '',
      sortBy: 'asc',
      currentTotalCount: 3,
    });
    expect(asc.displayList).toEqual(['alice', 'bob', 'charlie']);

    const desc = filterAndSortUsers({
      currentList: users,
      labels,
      labelFilter: 'all',
      searchQuery: '',
      sortBy: 'desc',
      currentTotalCount: 3,
    });
    expect(desc.displayList).toEqual(['charlie', 'bob', 'alice']);
  });

  it('filters by label, unlabeled, and search query', () => {
    const onlyTeman = filterAndSortUsers({
      currentList: users,
      labels,
      labelFilter: 'Teman',
      searchQuery: '',
      sortBy: 'asc',
      currentTotalCount: 3,
    });
    expect(onlyTeman.displayList).toEqual(['alice']);
    expect(onlyTeman.realFilteredCount).toBe(1);

    const unlabeled = filterAndSortUsers({
      currentList: users,
      labels,
      labelFilter: 'unlabeled',
      searchQuery: '',
      sortBy: 'asc',
      currentTotalCount: 3,
    });
    expect(unlabeled.displayList).toEqual(['charlie']);
    expect(unlabeled.realFilteredCount).toBe(1);

    const searchRes = filterAndSortUsers({
      currentList: users,
      labels,
      labelFilter: 'all',
      searchQuery: 'bo',
      sortBy: 'asc',
      currentTotalCount: 3,
    });
    expect(searchRes.displayList).toEqual(['bob']);
    expect(searchRes.realFilteredCount).toBe(1);
  });
});
