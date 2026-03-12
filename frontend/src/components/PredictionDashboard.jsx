import React from 'react';

const DashboardCard = ({ title, value, subtitle, action, badge }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
      {badge && (
        <div className="flex justify-end mb-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${badge.colorClass}`}>
            {badge.label}
          </span>
        </div>
      )}
      
      <div>
        <p className="text-sm font-semibold text-gray-500 mb-1">{title}</p>
        <h3 className="text-[2rem] font-bold text-gray-900 leading-none">{value}</h3>
        {subtitle && <p className="text-sm font-medium text-gray-400 mt-2">{subtitle}</p>}
      </div>

      {action && (
        <div className="mt-6 pt-4 border-t border-gray-100">
          {action}
        </div>
      )}
    </div>
  );
};

import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement, Filler } from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement, Filler);

const PredictionDashboard = ({ analysis, predictedExpense, behavior, transactions, onPredict, onCluster, onReset }) => {
  
  const getBehaviorBadge = (val) => {
    if (!val) return null;
    const lowerVal = val.toLowerCase();
    
    if (lowerVal.includes('saver')) return { label: val, colorClass: 'bg-green-100 text-secondary' };
    if (lowerVal.includes('moderate')) return { label: val, colorClass: 'bg-blue-100 text-primary' };
    if (lowerVal.includes('heavy')) return { label: val, colorClass: 'bg-red-100 text-danger' };
    
    return { label: val, colorClass: 'bg-gray-100 text-gray-700' };
  };

  const dateTotals = {};
  const descriptionTotals = {};

  transactions.forEach(t => {
    const d = new Date(t.date);
    const dateStr = isNaN(d) ? 'Unknown' : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    
    dateTotals[dateStr] = (dateTotals[dateStr] || 0) + Number(t.amount);
    
    const desc = t.description ? t.description.substring(0, 15) : 'Other';
    descriptionTotals[desc] = (descriptionTotals[desc] || 0) + Number(t.amount);
  });

  const lineChartData = {
    labels: Object.keys(dateTotals),
    datasets: [{
      label: 'Daily Expense (₹)',
      data: Object.values(dateTotals),
      borderColor: '#2563EB',
      backgroundColor: 'rgba(37, 99, 235, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  const sortedDesc = Object.entries(descriptionTotals).sort((a, b) => b[1] - a[1]).slice(0, 5);
  
  const pieChartData = {
    labels: sortedDesc.map(d => d[0]),
    datasets: [{
      data: sortedDesc.map(d => d[1]),
      backgroundColor: [
        '#2563EB', '#10B981', '#EF4444', '#F59E0B', '#8B5CF6'
      ]
    }]
  };

  return (
    <div className="space-y-8 animate-fade-in">

      <div className="flex flex-col sm:flex-row justify-between items-center bg-blue-50 border border-blue-100 p-6 rounded-2xl shadow-sm">
        <div className="mb-4 sm:mb-0">
          <h3 className="text-xl font-bold text-gray-800">Generate Forecast</h3>
          <p className="text-sm text-gray-600 mt-1">Start fresh by clearing current data and analyzing a newly uploaded statement.</p>
        </div>
        <button 
          onClick={onReset}
          className="w-full sm:w-auto bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-sm"
        >
          Get New Prediction
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardCard 
          title="Total Expense"
          value={analysis?.totalExpense ? `₹${analysis.totalExpense.toLocaleString()}` : '₹0'}
          subtitle={transactions.length > 0 ? `Analyzed ${transactions.length} records` : 'No statement processed'}
        />
        
        <DashboardCard 
          title="Predicted Next Month Expense"
          value={predictedExpense ? `₹${predictedExpense.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : '---'}
          subtitle="AI Generated Forecast"
        />
        
        <DashboardCard 
          title="Financial Behavior Category"
          value={behavior || 'Unclassified'}
          subtitle="Based on spending patterns"
          badge={getBehaviorBadge(behavior)}
          action={
            <button 
              onClick={onCluster} 
              className="text-sm font-bold text-primary hover:text-blue-700 transition-colors"
            >
              Classify Behavior
            </button>
          }
        />
      </div>

      <div id="analytics-section" className="grid grid-cols-1 lg:grid-cols-2 gap-6 scroll-mt-24">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            Daily Expense Trend
          </h3>
          <div className="h-64">
            <Line data={lineChartData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            Top Expenses
          </h3>
          <div className="h-64 flex justify-center">
            {transactions.length > 0 ? (
              <Pie data={pieChartData} options={{ maintainAspectRatio: false }} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 font-medium">No data</div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-gray-100 bg-white">
          <h2 className="text-lg font-bold text-gray-800">
            Recent Transactions
          </h2>
        </div>
        
        <div className="overflow-x-auto w-full max-h-[500px] overflow-y-auto scrollbar-hide">
          <table className="w-full text-left border-collapse relative">
            <thead className="sticky top-0 bg-gray-50 z-10 shadow-sm">
              <tr className="text-gray-500 text-xs tracking-wider uppercase font-bold text-left">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {transactions.length > 0 ? (
                transactions.map((t, idx) => {
                  return (
                    <tr 
                      key={idx} 
                      className={`hover:bg-blue-50 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                    >
                      <td className="px-6 py-5 text-sm font-medium text-gray-500 whitespace-nowrap">
                        {new Date(t.date).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-800 font-semibold">
                        {t.description}
                      </td>
                      <td className="px-6 py-5 text-base font-bold text-right text-danger whitespace-nowrap">
                        ₹{Number(t.amount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="3" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center justify-center gap-4 text-gray-400">
                      <div>
                        <p className="font-bold text-xl text-gray-600">No Transactions Found</p>
                        <p className="text-sm font-medium mt-1">Upload a statement to populate this table.</p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PredictionDashboard;
