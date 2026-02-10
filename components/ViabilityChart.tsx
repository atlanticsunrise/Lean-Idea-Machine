import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

interface ViabilityChartProps {
  data: {
    marketDemand: number;
    feasibility: number;
    profitability: number;
    scalability: number;
    innovation: number;
  };
}

export const ViabilityChart: React.FC<ViabilityChartProps> = ({ data }) => {
  const chartData = [
    { subject: 'Market Demand', A: data.marketDemand, fullMark: 100 },
    { subject: 'Feasibility', A: data.feasibility, fullMark: 100 },
    { subject: 'Profitability', A: data.profitability, fullMark: 100 },
    { subject: 'Scalability', A: data.scalability, fullMark: 100 },
    { subject: 'Innovation', A: data.innovation, fullMark: 100 },
  ];

  return (
    <div className="h-64 w-full bg-white rounded-xl shadow-sm border border-slate-100 p-4 print:shadow-none print:border-slate-300 print:break-inside-avoid flex flex-col">
      <h3 className="text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wide">Agentic Diagnostic Test</h3>
      <div className="flex-1 min-h-0 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Score"
              dataKey="A"
              stroke="#4f46e5"
              strokeWidth={2}
              fill="#6366f1"
              fillOpacity={0.3}
              isAnimationActive={false}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              itemStyle={{ color: '#4f46e5', fontWeight: 600 }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};