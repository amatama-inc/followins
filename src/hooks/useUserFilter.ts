import { useMemo } from 'react';
import { deobfuscate } from '@/utils/crypto';

export interface UseUserFilterProps {
  currentList: string[];
  labels: Record<string, string>;
  labelFilter: string;
  searchQuery: string;
  sortBy: "random" | "asc" | "desc";
  currentTotalCount: number;
}

export function applyLabelFilter(
  list: string[],
  labels: Record<string, string>,
  labelFilter: string
): string[] {
  if (labelFilter === 'unlabeled') {
    return list.filter((u) => !labels[u]);
  }
  if (labelFilter !== 'all') {
    return list.filter((u) => labels[u] === labelFilter);
  }
  return list;
}

export function filterAndSortUsers({
  currentList,
  labels,
  labelFilter,
  searchQuery,
  sortBy,
  currentTotalCount,
}: UseUserFilterProps) {
  let filteredList = applyLabelFilter([...currentList], labels, labelFilter);
  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase();
    filteredList = filteredList.filter((u) => deobfuscate(u).toLowerCase().includes(q));
  }

  let realFilteredCount: number;
  if (searchQuery.trim() === '') {
    if (labelFilter === 'all') {
      realFilteredCount = currentTotalCount;
    } else if (labelFilter === 'unlabeled') {
      const labeledCount = Object.keys(labels).length;
      realFilteredCount = Math.max(0, currentTotalCount - labeledCount);
    } else {
      realFilteredCount = currentList.filter((u) => labels[u] === labelFilter).length;
    }
  } else {
    realFilteredCount = filteredList.length;
  }

  const listToSort = [...filteredList];
  if (sortBy === 'asc') {
    listToSort.sort((a, b) => deobfuscate(a).localeCompare(deobfuscate(b)));
  } else if (sortBy === 'desc') {
    listToSort.sort((a, b) => deobfuscate(b).localeCompare(deobfuscate(a)));
  } else {
    listToSort.sort(() => 0.5 - Math.random());
  }

  return {
    filteredList,
    realFilteredCount,
    displayList: listToSort.map(deobfuscate),
  };
}

export function useUserFilter(props: UseUserFilterProps) {
  const { currentList, labels, labelFilter, searchQuery, sortBy, currentTotalCount } = props;

  return useMemo(
    () =>
      filterAndSortUsers({
        currentList,
        labels,
        labelFilter,
        searchQuery,
        sortBy,
        currentTotalCount,
      }),
    [currentList, labels, labelFilter, searchQuery, sortBy, currentTotalCount]
  );
}
