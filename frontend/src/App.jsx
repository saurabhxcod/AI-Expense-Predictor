import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import UploadCard from './components/UploadCard';
import PredictionDashboard from './components/PredictionDashboard';

function App() {
  const [file, setFile] = useState(null);
  
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('ai_expense_transactions');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  
  const [analysis, setAnalysis] = useState(() => {
    try {
      const saved = localStorage.getItem('ai_expense_analysis');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  
  const [predictedExpense, setPredictedExpense] = useState(() => {
    try {
      const saved = localStorage.getItem('ai_expense_predicted');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  
  const [behavior, setBehavior] = useState(() => {
    try {
      const saved = localStorage.getItem('ai_expense_behavior');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    localStorage.setItem('ai_expense_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('ai_expense_analysis', JSON.stringify(analysis));
  }, [analysis]);

  useEffect(() => {
    localStorage.setItem('ai_expense_predicted', JSON.stringify(predictedExpense));
  }, [predictedExpense]);

  useEffect(() => {
    localStorage.setItem('ai_expense_behavior', JSON.stringify(behavior));
  }, [behavior]);

  useEffect(() => {
    if (transactions.length === 0) {
      fetchTransactions();
      fetchAnalysis();
    }
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get('http://localhost:5000/transactions');
      if (res.data && res.data.length > 0) {
        setTransactions(res.data);
      }
    } catch (err) {
      if (transactions.length === 0) console.error("Fetch transactions error:", err);
    }
  };

  const fetchAnalysis = async () => {
    try {
      const res = await axios.get('http://localhost:5000/analysis');
      if (res.data) setAnalysis(res.data);
    } catch (err) {
      if (!analysis) console.error("Fetch analysis error:", err);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      return alert('Please select a file first.');
    }
    const formData = new FormData();
    formData.append('file', file);
    setLoading(true);
    setError(null);
    try {
      await axios.post('http://localhost:5000/upload', formData);
      await fetchTransactions();
      await fetchAnalysis();
      
      try {
        await handlePredict();
        await handleCluster();
      } catch (e) {
        console.error("Auto prediction error:", e);
      }
      
      setFile(null); 
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.response?.data?.message || "Failed to parse document. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePredict = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('http://localhost:5000/predict-expense');
      if (res.data && res.data.predictedExpense !== undefined) {
         setPredictedExpense(res.data.predictedExpense);
      }
    } catch (err) {
      console.error(err);
      setError("AI model prediction failed. Please re-upload data.");
    } finally {
      setLoading(false);
    }
  };

  const handleCluster = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('http://localhost:5000/cluster-behavior');
      if (res.data && res.data.behavior) {
        setBehavior(res.data.behavior);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to classify financial behavior.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      await axios.delete('http://localhost:5000/reset');
      setTransactions([]);
      setAnalysis(null);
      setPredictedExpense(null);
      setBehavior(null);
      setFile(null);
      setError(null);
      localStorage.removeItem('ai_expense_transactions');
      localStorage.removeItem('ai_expense_analysis');
      localStorage.removeItem('ai_expense_predicted');
      localStorage.removeItem('ai_expense_behavior');
    } catch (err) {
      console.error(err);
      setError("Failed to reset application data.");
    } finally {
      setLoading(false);
    }
  };

  const showDashboard = transactions.length > 0 || analysis || predictedExpense || behavior;

  return (
    <div className="flex h-screen overflow-hidden bg-background font-sans text-gray-800">
      
      <Sidebar />

      <div className="flex-1 flex flex-col md:ml-64 w-full h-full relative overflow-y-auto">
        <Header />

        <main className="flex-1 p-6 md:p-8 xl:p-10">
          <div className="max-w-6xl mx-auto space-y-8">
            
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-xl flex items-center gap-3 shadow-sm animate-fade-in">
                <span className="font-bold">Error:</span>
                <span className="font-medium">{error}</span>
              </div>
            )}

            {!showDashboard && (
              <div id="upload-section" className="max-w-3xl mx-auto w-full mt-10 scroll-mt-24">
                <UploadCard 
                  file={file} 
                  setFile={setFile} 
                  onUpload={handleUpload} 
                  loading={loading} 
                />
              </div>
            )}

            {showDashboard && (
              <div className="animate-fade-in flex flex-col gap-8">
                <PredictionDashboard 
                  analysis={analysis} 
                  predictedExpense={predictedExpense} 
                  behavior={behavior} 
                  transactions={transactions} 
                  onPredict={handlePredict}
                  onCluster={handleCluster}
                  onReset={handleReset}
                />
                
                <div id="upload-section" className="max-w-3xl mx-auto w-full mt-8 scroll-mt-24">
                  <div className="border-t border-gray-200 pt-8">
                     <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">Upload New Dataset</h3>
                     <UploadCard 
                      file={file} 
                      setFile={setFile} 
                      onUpload={handleUpload} 
                      loading={loading} 
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
