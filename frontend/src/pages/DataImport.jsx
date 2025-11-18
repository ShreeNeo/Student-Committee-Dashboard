import React, { useState, useEffect } from 'react';
import {
  Upload,
  FileSpreadsheet,
  Link as LinkIcon,
  Download,
  Check,
  X,
  ArrowRight,
} from 'lucide-react';
import { importAPI, templateAPI, columnAPI } from '../utils/api';
import { suggestColumnMapping } from '../utils/helpers';
import Button from '../components/shared/Button';
import Modal from '../components/shared/Modal';
import Loading from '../components/shared/Loading';
import Input, { Select } from '../components/shared/Input';

const DataImport = () => {
  const [activeTab, setActiveTab] = useState('excel');
  const [templates, setTemplates] = useState([]);
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(false);

  // Excel/CSV state
  const [file, setFile] = useState(null);
  const [uploadData, setUploadData] = useState(null);
  const [columnMapping, setColumnMapping] = useState({});
  const [showMappingModal, setShowMappingModal] = useState(false);

  // Google Sheets state
  const [sheetsUrl, setSheetsUrl] = useState('');
  const [sheetsData, setSheetsData] = useState(null);

  // Import history
  const [importHistory, setImportHistory] = useState([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [templatesRes, activeRes, historyRes] = await Promise.all([
        templateAPI.getAll(),
        templateAPI.getActive(),
        importAPI.getHistory(10),
      ]);

      setTemplates(templatesRes.data);

      if (activeRes.data) {
        setActiveTemplate(activeRes.data);
        const columnsRes = await templateAPI.getWithColumns(activeRes.data.id);
        setColumns(columnsRes.data.columns || []);
      }

      setImportHistory(historyRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleFileUpload = async (e) => {
    const uploadedFile = e.target.files[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    setLoading(true);

    try {
      const result = await importAPI.uploadExcel(uploadedFile);

      if (result.success) {
        setUploadData(result.data);

        // Auto-suggest column mapping
        if (columns.length > 0) {
          const suggestedMapping = suggestColumnMapping(
            result.data.headers,
            columns
          );
          setColumnMapping(suggestedMapping);
        }

        setShowMappingModal(true);
      }
    } catch (error) {
      alert('Error uploading file: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSheetsFetch = async () => {
    if (!sheetsUrl.trim()) {
      alert('Please enter a Google Sheets URL');
      return;
    }

    setLoading(true);

    try {
      const result = await importAPI.importGoogleSheets(sheetsUrl, null, null);

      if (result.success) {
        setSheetsData(result.data);

        // Auto-suggest column mapping
        if (columns.length > 0) {
          const suggestedMapping = suggestColumnMapping(
            result.data.headers,
            columns
          );
          setColumnMapping(suggestedMapping);
        }

        setShowMappingModal(true);
      }
    } catch (error) {
      alert('Error fetching Google Sheets: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    // Validate mapping
    const requiredColumns = columns.filter((col) => col.required);
    const mappedColumns = Object.keys(columnMapping);

    const missingRequired = requiredColumns.filter(
      (col) => !mappedColumns.includes(col.column_id)
    );

    if (missingRequired.length > 0) {
      alert(
        `Please map required columns: ${missingRequired
          .map((col) => col.name)
          .join(', ')}`
      );
      return;
    }

    setLoading(true);

    try {
      let result;

      if (activeTab === 'excel' && uploadData) {
        // Process Excel/CSV import
        result = await importAPI.processImport(
          uploadData.preview, // Using preview data for demo
          columnMapping,
          activeTemplate?.id,
          file.name
        );
      } else if (activeTab === 'sheets' && sheetsData) {
        // Process Google Sheets import
        result = await importAPI.importGoogleSheets(
          sheetsUrl,
          columnMapping,
          activeTemplate?.id
        );
      }

      if (result.success) {
        alert(
          `Successfully imported ${result.imported} rows${
            result.failed > 0 ? ` (${result.failed} failed)` : ''
          }`
        );
        setShowMappingModal(false);
        setUploadData(null);
        setSheetsData(null);
        setFile(null);
        setSheetsUrl('');
        loadInitialData();
      }
    } catch (error) {
      alert('Error importing data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderExcelImport = () => (
    <div className="space-y-6">
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-primary-500 transition-colors">
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileUpload}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          <FileSpreadsheet className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-sm text-gray-600">
            Click to upload or drag and drop
          </p>
          <p className="text-xs text-gray-500">Excel (.xlsx, .xls) or CSV files</p>
        </label>
      </div>

      {file && (
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="text-blue-600" size={24} />
            <div>
              <p className="font-medium text-blue-900">{file.name}</p>
              <p className="text-sm text-blue-700">
                {uploadData?.totalRows || 0} rows detected
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderSheetsImport = () => (
    <div className="space-y-6">
      <div className="card">
        <h3 className="font-medium text-gray-900 mb-4">
          Import from Google Sheets
        </h3>
        <div className="space-y-4">
          <Input
            label="Google Sheets URL"
            value={sheetsUrl}
            onChange={(e) => setSheetsUrl(e.target.value)}
            placeholder="https://docs.google.com/spreadsheets/d/..."
          />
          <p className="text-sm text-gray-600">
            Note: The sheet must be publicly accessible (view permissions)
          </p>
          <Button onClick={handleGoogleSheetsFetch} disabled={!sheetsUrl.trim()}>
            <LinkIcon size={18} />
            Fetch Data
          </Button>
        </div>
      </div>

      {sheetsData && (
        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center gap-3">
            <Check className="text-green-600" size={24} />
            <div>
              <p className="font-medium text-green-900">Data fetched successfully</p>
              <p className="text-sm text-green-700">
                {sheetsData.totalRows || 0} rows detected
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderMappingModal = () => {
    const sourceData = activeTab === 'excel' ? uploadData : sheetsData;
    if (!sourceData) return null;

    return (
      <Modal
        isOpen={showMappingModal}
        onClose={() => setShowMappingModal(false)}
        title="Map Columns"
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowMappingModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleImport} disabled={loading}>
              {loading ? 'Importing...' : 'Import Data'}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              Map columns from your source file to dashboard columns. Required fields
              are marked with an asterisk (*).
            </p>
          </div>

          {/* Preview Data */}
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Data Preview</h3>
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {sourceData.headers.map((header, i) => (
                      <th
                        key={i}
                        className="px-4 py-2 text-left text-xs font-medium text-gray-500"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sourceData.preview.slice(0, 3).map((row, i) => (
                    <tr key={i}>
                      {sourceData.headers.map((header, j) => (
                        <td
                          key={j}
                          className="px-4 py-2 text-sm text-gray-900 whitespace-nowrap"
                        >
                          {row[header] || '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Column Mapping */}
          <div>
            <h3 className="font-medium text-gray-900 mb-4">Column Mapping</h3>
            <div className="space-y-3">
              {columns.map((column) => (
                <div
                  key={column.id}
                  className="flex items-center gap-4 p-3 border border-gray-200 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">
                        {column.name}
                      </span>
                      {column.required && (
                        <span className="text-red-500 text-sm">*</span>
                      )}
                      <span className="badge badge-gray text-xs">
                        {column.type}
                      </span>
                    </div>
                  </div>

                  <ArrowRight className="text-gray-400" size={20} />

                  <div className="flex-1">
                    <Select
                      value={columnMapping[column.column_id] || ''}
                      onChange={(e) =>
                        setColumnMapping({
                          ...columnMapping,
                          [column.column_id]: e.target.value,
                        })
                      }
                    >
                      <option value="">- Skip -</option>
                      {sourceData.headers.map((header) => (
                        <option key={header} value={header}>
                          {header}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    );
  };

  if (!activeTemplate) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">
          Please select an active template before importing data.
        </p>
        <Button onClick={() => (window.location.href = '/columns')}>
          Go to Column Manager
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Import Data</h1>
        <p className="text-gray-600 mt-1">
          Import data from Excel, CSV, or Google Sheets
        </p>
      </div>

      {/* Active Template */}
      <div className="card bg-primary-50 border-primary-200">
        <p className="text-sm text-primary-900">
          <strong>Active Template:</strong> {activeTemplate.name} (
          {columns.length} columns)
        </p>
      </div>

      {/* Tabs */}
      <div className="card p-0">
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('excel')}
              className={`px-6 py-4 font-medium border-b-2 transition-colors ${
                activeTab === 'excel'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <FileSpreadsheet size={20} />
                Excel / CSV Upload
              </div>
            </button>
            <button
              onClick={() => setActiveTab('sheets')}
              className={`px-6 py-4 font-medium border-b-2 transition-colors ${
                activeTab === 'sheets'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <LinkIcon size={20} />
                Google Sheets
              </div>
            </button>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <Loading text="Processing..." />
          ) : (
            <>
              {activeTab === 'excel' && renderExcelImport()}
              {activeTab === 'sheets' && renderSheetsImport()}
            </>
          )}
        </div>
      </div>

      {/* Import History */}
      {importHistory.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Imports
          </h2>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>File/URL</th>
                  <th>Rows Imported</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {importHistory.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="badge badge-primary">
                        {item.source_type}
                      </span>
                    </td>
                    <td className="max-w-xs truncate">{item.source_name}</td>
                    <td>
                      <span className="text-green-600 font-medium">
                        {item.rows_imported}
                      </span>
                      {item.rows_failed > 0 && (
                        <span className="text-red-600 ml-2">
                          ({item.rows_failed} failed)
                        </span>
                      )}
                    </td>
                    <td>{new Date(item.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {renderMappingModal()}
    </div>
  );
};

export default DataImport;
