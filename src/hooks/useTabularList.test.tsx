import { describe, expect, it } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTabularList } from './useTabularList';

const items = Array.from({ length: 25 }, (_, i) => ({ id: i, name: i < 3 ? 'alpha' : 'beta' }));

describe('useTabularList (tabular list module)', () => {
  it('paginates the full list by default and resets on search', () => {
    const { result } = renderHook(() => useTabularList(items, { searchFields: [i => i.name] }));
    expect(result.current.totalItems).toBe(25);
    expect(result.current.pagedItems).toHaveLength(10);
    act(() => result.current.setSearchTerm('alpha'));
    expect(result.current.totalItems).toBe(3);
    expect(result.current.page).toBe(1);
    expect(result.current.pagedItems).toHaveLength(3);
  });

  it('respects an external search term without owning the setter', () => {
    const { result } = renderHook(() => useTabularList(items, { searchTerm: 'beta' }));
    expect(result.current.searchTerm).toBe('beta');
    expect(result.current.totalItems).toBe(25); // no searchFields: caller pre-filtered
    act(() => result.current.setSearchTerm('alpha'));
    expect(result.current.searchTerm).toBe('beta');
  });
});
