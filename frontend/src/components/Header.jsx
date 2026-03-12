import { UserCircle } from 'lucide-react';

const Header = () => {
  return (
    <header className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm flex items-center justify-between px-6 py-4 w-full">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">AI Smart Expense Analyzer</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 cursor-pointer">
           <UserCircle size={32} className="text-gray-400" />
           <div className="hidden sm:block">
             <p className="text-sm font-bold text-gray-700">User</p>
           </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
