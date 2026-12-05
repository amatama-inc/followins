"use client";

import { useState, useMemo } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { useLanguage } from '@/i18n/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import ChartContainer from './ChartContainer';
import CustomSelect from '../ui/CustomSelect';

interface SeasonalityRadarProps {
  data: { date: string, followers: number }[];
}


export default function SeasonalityRadar({ data }: SeasonalityRadarProps) {
  const { t } = useLanguage();
  const { isDark } = useTheme();
  const MONTHS = t('months') as unknown as string[];
  const [selectedYear, setSelectedYear] = useState<string>('all');

  const availableYears = useMemo(() => {
    if (!data || data.length === 0) return [];
    // Ekstrak tahun dari "YYYY-MM"
    const years = new Set(data.map(d => d.date.split('-')[0]));
    return Array.from(years).sort().reverse();
  }, [data]);

  const chartData = useMemo(() => {
    // Inisialisasi 12 bulan dengan 0
    const monthlyMap: Record<string, number> = {};
    MONTHS.forEach(m => monthlyMap[m] = 0);

    data.forEach(item => {
      if (!item.date) return;
      const [year, monthStr] = item.date.split('-');
      if (selectedYear === 'all' || selectedYear === year) {
        const monthIndex = parseInt(monthStr, 10) - 1;
        if (monthIndex >= 0 && monthIndex < 12) {
          monthlyMap[MONTHS[monthIndex]] += item.followers;
        }
      }
    });

    return MONTHS.map(month => ({
      month,
      followers: monthlyMap[month]
    }));
  }, [data, selectedYear, MONTHS]);

  if (!data || data.length === 0) return null;

  return (
    <ChartContainer
      title={t('seasonTitle')}
      description={selectedYear === 'all' 
        ? t('seasonDescAll')
        : `${t('seasonDescYear')} ${selectedYear}?`
      }
      controls={
        availableYears.length > 0 && (
          <CustomSelect
            value={selectedYear}
            onChange={(val) => setSelectedYear(val)}
            ariaLabel={String(t('seasonTitle'))}
            className="min-w-[150px]"
            options={[
              { value: 'all', label: String(t('seasonAllTime')) },
              ...availableYears.map((year) => ({
                value: year,
                label: `${t('growthYear')} ${year}`,
              })),
            ]}
          />
        )
      }
    >
      <div
        role="img"
        aria-label={`${t('seasonTitle')} (${selectedYear})`}
        className="h-72 md:h-96 w-full relative z-10 flex items-center justify-center"
      >
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
            <PolarGrid stroke={isDark ? '#27272a' : '#e4e2da'} />
            <PolarAngleAxis dataKey="month" tick={{ fill: isDark ? '#a1a1aa' : '#63625d', fontSize: 12, fontFamily: 'monospace' }} />
            <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={{ fill: isDark ? '#71717a' : '#78716c', fontSize: 10, fontFamily: 'monospace' }} axisLine={false} />
            <Radar name={t('seasonTotalFollowers')} dataKey="followers" stroke="#10b981" strokeWidth={2} fill="#34d399" fillOpacity={0.4} />
            <Tooltip 
              contentStyle={{ backgroundColor: isDark ? '#18181b' : '#fbfaf7', borderRadius: '12px', border: `1px solid ${isDark ? '#3f3f46' : '#e4e2da'}`, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.15)', fontFamily: 'monospace' }}
              labelStyle={{ fontWeight: 'bold', color: isDark ? '#f4f4f5' : '#1f1f23' }}
              itemStyle={{ fontWeight: 'bold', color: isDark ? '#34d399' : '#0f766e' }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </ChartContainer>
  );
}
