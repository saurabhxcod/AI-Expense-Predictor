import { Home, PieChart, Upload, BarChart2 } from 'lucide-react';

const Sidebar = () => {
  return (
    <div className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col fixed h-full z-10 shadow-sm">
      <div className="p-6 border-b border-gray-100 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white shrink-0 shadow-sm">
          <PieChart size={18} strokeWidth={2.5} />
        </div>
        <h1 className="font-bold text-gray-800 text-xl tracking-tight">FinDashboard</h1>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
        <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-50 text-primary font-semibold transition-colors">
          <Home size={20} />
          <span>Dashboard</span>
        </a>
        <a href="#upload-section" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 text-gray-600 font-medium transition-colors">
          <Upload size={20} />
          <span>Upload Data</span>
        </a>
        <a href="#analytics-section" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 text-gray-600 font-medium transition-colors">
          <BarChart2 size={20} />
          <span>Analytics</span>
        </a>
      </nav>
    </div>
  );
};

export default Sidebar;
