import { describe, it, expect } from 'vitest';
import { getLabelColor, getColorClasses } from '@/utils/labelColors';

describe('UT-04: labelColors.ts', () => {
  it('maps semantic Indonesian and English keywords to expected palette colors', () => {
    expect(getLabelColor('Teman Kampus')).toBe('blue');
    expect(getLabelColor('Best Friend')).toBe('blue');
    expect(getLabelColor('Keluarga Besar')).toBe('purple');
    expect(getLabelColor('Abaikan Saja')).toBe('slate');
    expect(getLabelColor('Sudah Unfollow')).toBe('rose');
    expect(getLabelColor('Brand Partner')).toBe('teal');
  });

  it('returns valid Tailwind badge classes for every color variant', () => {
    expect(getColorClasses('blue')).toContain('bg-blue-50');
    expect(getColorClasses('purple')).toContain('bg-purple-50');
    expect(getColorClasses('slate')).toContain('bg-slate-50');
    expect(getColorClasses('rose')).toContain('bg-rose-50');
    expect(getColorClasses('teal')).toContain('bg-teal-50');
  });
});
