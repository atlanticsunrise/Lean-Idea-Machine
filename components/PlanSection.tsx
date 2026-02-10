import React from 'react';

interface PlanSectionProps {
  title: string;
  content: string | string[];
  icon?: React.ReactNode;
  className?: string;
}

export const PlanSection: React.FC<PlanSectionProps> = ({ title, content, icon, className = "" }) => {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full transition-all hover:shadow-md print:shadow-none print:border-2 print:border-slate-300 print:break-inside-avoid ${className}`}>
      <div className="flex items-center gap-2 mb-3">
        {icon && <span className="text-indigo-500 print:text-black">{icon}</span>}
        <h3 className="text-lg font-bold text-slate-800 print:text-black">{title}</h3>
      </div>
      <div className="text-slate-600 text-sm leading-relaxed flex-grow print:text-black">
        {Array.isArray(content) ? (
          <ul className="list-disc pl-5 space-y-1">
            {content.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="whitespace-pre-wrap">{content}</p>
        )}
      </div>
    </div>
  );
};