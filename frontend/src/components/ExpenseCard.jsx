import React from 'react';

const ExpenseCard = ({ title, value, subtitle, icon: Icon, colorClass, gradientClass, action, delayClass = "" }) => {
  return (
    <div className={`bg-white shadow-sm border border-gray-100 p-8 rounded-2xl flex flex-col justify-between hover:shadow-md transition-shadow duration-300 relative overflow-hidden group animate-fade-in ${delayClass}`}>
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-500">
        <Icon size={120} className={colorClass} strokeWidth={1} />
      </div>
      
      <div className="relative z-10 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-xl shadow-sm border border-gray-100 ${gradientClass}`}>
            <Icon size={24} className="text-white drop-shadow-sm" strokeWidth={2} />
          </div>
          <h3 className="text-gray-500 font-semibold uppercase tracking-wider text-sm">{title}</h3>
        </div>
        
        <div>
          <h4 className={`text-4xl font-bold tracking-tight text-gray-800 ${colorClass.includes('emerald') ? 'text-emerald-600' : ''}`}>
             {value}
          </h4>
          {subtitle && <p className="text-gray-400 font-medium text-sm mt-1">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
};

export default ExpenseCard;
