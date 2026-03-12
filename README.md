# AI Smart Expense Analyzer

A modern, fintech-style web application that analyzes bank statements, categorizes financial behavior, and predicts future expenses using Machine Learning.

## Features
- **Upload Bank Statements**: Supports CSV and Excel formats.
- **Data Analytics**: Visualizes daily expense trends and top spending categories via Chart.js.
- **Machine Learning**: Predicts next month's total expenses using a Random Forest Regressor and classifies user financial behavior via Clustering.
- **Cloud Database**: Optionally stores and fetches records entirely from Supabase.
- **Clean Interface**: Features a beautiful Tailwind CSS-powered, fully responsive dashboard.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Vite, Chart.js, Lucide-react
- **Backend**: Node.js, Express, Supabase (PostgreSQL), Multer
- **Machine Learning Scripts**: Python, Pandas, Scikit-learn

## Setup Instructions

### 1. Backend Setup
1. Navigate to the \`backend\` directory: \`cd backend\`
2. Install dependencies: \`npm install\`
3. Create a \`.env\` file inside the \`backend\` directory with your Supabase credentials:
   \`\`\`
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_KEY=your_supabase_anon_key
   PORT=5000
   \`\`\`
4. Setup your Python environment and install the required ML packages:
   \`\`\`bash
   pip install pandas scikit-learn supabase python-dotenv
   \`\`\`
5. Start the backend server: \`npm start\`

### 2. Frontend Setup
1. Navigate to the \`frontend\` directory: \`cd frontend\`
2. Install dependencies: \`npm install\`
3. Start the development server: \`npm run dev\`
4. Open your browser and navigate to \`http://localhost:5173\`.

## Usage
Simply drag and drop your bank statement (CSV/Excel) into the dashboard. The application will parse your transactions, chart your top behaviors, and run Python ML scripts to predict your expenses for the upcoming month.
