import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, Settings, Upload, FileText, Link as LinkIcon } from 'lucide-react';

// Pages
import Dashboard from './pages/Dashboard';
import ColumnManager from './pages/ColumnManager';
import DataImport from './pages/DataImport';
import FormBuilder from './pages/FormBuilder';
import PublicForm from './pages/PublicForm';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public form route (no layout) */}
        <Route path="/form/:formId" element={<PublicForm />} />

        {/* Main app routes with layout */}
        <Route path="/*" element={<MainLayout />} />
      </Routes>
    </Router>
  );
}

function MainLayout() {
  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/columns', icon: Settings, label: 'Column Manager' },
    { path: '/import', icon: Upload, label: 'Import Data' },
    { path: '/forms', icon: FileText, label: 'Form Builder' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <LayoutDashboard className="h-8 w-8 text-primary-600" />
                <span className="ml-2 text-xl font-bold text-gray-900">
                  Action Dashboard
                </span>
              </div>
              <div className="hidden sm:ml-8 sm:flex sm:space-x-4">
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 px-3 py-2 border-b-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'border-primary-500 text-primary-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`
                    }
                  >
                    <item.icon size={18} />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/columns" element={<ColumnManager />} />
          <Route path="/import" element={<DataImport />} />
          <Route path="/forms" element={<FormBuilder />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
            Action Dashboard - Customizable Data Management
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
