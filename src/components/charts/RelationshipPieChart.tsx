"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';

interface RelationshipPieChartProps {
  unfollowers: number;
  fans: number;
  mutuals: number;
}

export default function RelationshipPieChart({ unfollowers, fans, mutuals }: RelationshipPieChartProps) {
  const { t, language } = useLanguage();
  const { isDark } = useTheme();
  const data = [
    { key: 'unfollowers', name: t('relNotFollowBack'), value: unfollowers, color: '#52525b' },
    { key: 'mutuals', name: t('relMutual'), value: mutuals, color: '#10b981' },
    { key: 'fans', name: t('relFans'), value: fans, color: '#14b8a6' },
  ];

  // Sembunyikan bagian yang bernilai 0
  const filteredData = data.filter(item => item.value > 0);

  // Render teks persentase di tengah potongan (slice) pie
  const renderCustomizedLabel = ({ cx = 0, cy = 0, midAngle = 0, innerRadius = 0, outerRadius = 0, percent = 0, index = 0 }: {
    cx?: number;
    cy?: number;
    midAngle?: number;
    innerRadius?: number;
    outerRadius?: number;
    percent?: number;
    index?: number;
  }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

    const sliceKey = filteredData[index]?.key;
    const fillCol = sliceKey === 'mutuals' || sliceKey === 'fans' ? '#09090b' : '#f4f4f5';

    if (percent < 0.05) return null;

    return (
      <text x={x} y={y} fill={fillCol} fontSize="13" fontWeight="bold" textAnchor="middle" dominantBaseline="central">
        {`${(percent * 100).toFixed(1)}%`}
      </text>
    );
  };

  return (
    <div className="w-full h-full flex flex-col bg-white border border-zinc-200 rounded-2xl lg:rounded-3xl p-5 lg:p-8 shadow-sm relative overflow-hidden">
      
      <div className="relative z-10 border-b border-zinc-200 pb-4 lg:pb-6">
        <h3 className="text-fluid-widget-title font-bold text-zinc-900 tracking-tight mb-1 lg:mb-2">{t('relTitle')}</h3>
        <p className="text-fluid-widget-desc text-zinc-600 font-light max-w-2xl">
          {t('relDesc')}
        </p>
      </div>
      
      <div
        role="img"
        aria-label={`${t('relTitle')}: ${unfollowers} ${t('relNotFollowBack')}, ${mutuals} ${t('relMutual')}, ${fans} ${t('relFans')}`}
        className="h-64 md:h-72 lg:h-80 w-full flex justify-center items-center relative z-10 mt-4 lg:mt-0"
      >
        {filteredData.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center p-6 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 w-full h-full">
            <PieChartIcon className="w-10 h-10 text-zinc-400 mb-3" aria-hidden="true" />
            <p className="text-sm font-medium text-zinc-700">
              {language === 'en' ? 'No relationship data yet' : 'Belum ada data relasi'}
            </p>
          </div>
        ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={filteredData}
              cx="50%"
              cy="50%"
              innerRadius="40%"
              outerRadius="90%"
              labelLine={false}
              label={renderCustomizedLabel}
              dataKey="value"
              isAnimationActive={true}
              stroke={isDark ? '#18181b' : '#fbfaf7'}
              strokeWidth={2} 
            >
              {filteredData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ backgroundColor: isDark ? '#18181b' : '#fbfaf7', borderRadius: '12px', border: `1px solid ${isDark ? '#3f3f46' : '#e4e2da'}`, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.15)', fontFamily: 'monospace' }}
              itemStyle={{ fontWeight: 'bold', color: isDark ? '#f4f4f5' : '#1f1f23' }}
            />
          </PieChart>
        </ResponsiveContainer>
        )}
      </div>

      {/* Custom Responsive Legend */}
      <div className="flex flex-col sm:flex-row flex-wrap justify-center items-start sm:items-center gap-3 sm:gap-6 mt-4 w-full relative z-10 px-2">
        {filteredData.map((item, index) => (
          <div key={index} className="flex items-center gap-2.5 text-xs sm:text-sm text-zinc-600 font-medium">
            <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></span>
            <span>{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
