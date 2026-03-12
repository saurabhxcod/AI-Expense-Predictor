import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle2, FileText, FileUp, Loader2 } from 'lucide-react';

const UploadCard = ({ file, setFile, onUpload, loading }) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const triggerFileSelect = () => {
    inputRef.current?.click();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full animate-fade-in transition-all">
      <div className="mb-6 border-b border-gray-100 pb-4">
        <h2 className="text-2xl font-bold text-gray-800">
          Upload Bank Statement
        </h2>
        <p className="text-gray-500 mt-1 text-sm">Drag & drop your CSV below to begin analysis</p>
      </div>
      
      <div 
        className={`relative flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-xl transition-all cursor-pointer bg-gray-50 ${
          dragActive 
            ? 'border-primary bg-blue-50' 
            : 'border-gray-300 hover:border-primary hover:bg-gray-100'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={!file ? triggerFileSelect : undefined}
      >
        <input 
          ref={inputRef}
          type="file" 
          className="hidden" 
          onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])} 
          accept=".csv,.xlsx,.xls" 
        />
        
        {file ? (
           <div className="flex flex-col items-center gap-3 text-center z-10">
            <div className="w-16 h-16 bg-green-100 text-secondary rounded-full flex items-center justify-center">
              <CheckCircle2 size={32} />
            </div>
            <div>
              <p className="font-semibold text-gray-800 flex items-center justify-center gap-2">
                <FileText size={18} className="text-secondary" />
                {file.name}
              </p>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
                if (inputRef.current) inputRef.current.value = '';
              }}
              className="mt-2 text-sm text-danger hover:underline font-medium"
            >
              Remove file
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-center z-10 pointer-events-none">
            <div className={`w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-sm transition-colors ${dragActive ? 'text-primary' : 'text-gray-400'}`}>
              <UploadCloud size={32} />
            </div>
            <div>
              <p className="font-semibold text-gray-700">Click to browse or drag file here</p>
              <p className="text-gray-400 mt-1 text-xs font-medium">Supports .csv, .xls</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8">
        <button 
          onClick={onUpload} 
          disabled={loading || !file}
          className={`w-full py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all 
            ${!file || loading 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200' 
              : 'bg-primary text-white hover:bg-blue-700 hover:shadow-lg shadow-sm hover:-translate-y-0.5'
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} /> Processing Statement...
            </>
          ) : (
             <>
              <FileUp size={20} /> 
              Analyze Expenses
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default UploadCard;
