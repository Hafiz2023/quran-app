import type { SortDirection } from '@/components/admin/SortableHeader';

export interface SortState<K extends string> {
    key: K;
    direction: SortDirection;
}

export function toggleSortState<K extends string>(current: SortState<K>, nextKey: K): SortState<K> {
    if (current.key === nextKey) {
        return {
            key: nextKey,
            direction: current.direction === 'asc' ? 'desc' : 'asc',
        };
    }
    return { key: nextKey, direction: 'asc' };
}

export function compareValues(a: unknown, b: unknown, direction: SortDirection): number {
    const multiplier = direction === 'asc' ? 1 : -1;

    if (typeof a === 'number' && typeof b === 'number') {
        return (a - b) * multiplier;
    }

    const strA = String(a ?? '').toLowerCase();
    const strB = String(b ?? '').toLowerCase();
    return strA.localeCompare(strB, undefined, { numeric: true }) * multiplier;
}
