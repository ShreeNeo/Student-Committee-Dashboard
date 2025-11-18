import React, { useState, useEffect } from 'react';
import { Plus, Search, Download, Filter, Edit, Trash2, MoreVertical, RefreshCw } from 'lucide-react';
import { dataAPI, templateAPI, exportAPI } from '../utils/api';
import { formatDate, getPriorityColor, validateEntry } from '../utils/helpers';
import Button from '../components/shared/Button';
import Modal from '../components/shared/Modal';
import Loading from '../components/shared/Loading';
import Input, { TextArea, Select } from '../components/shared/Input';
import { StatusBadge, PriorityBadge } from '../components/shared/Badge';

const Dashboard = () => {
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [pagination, setPagination] = useState({ page: 1, limit: 50, total: 0 });
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadTemplateAndData();
  }, [pagination.page]);

  const loadTemplateAndData = async () => {
    try {
      setLoading(true);
      // Load active template and columns
      const templateResponse = await templateAPI.getActive();
      if (templateResponse.data) {
        setActiveTemplate(templateResponse.data);
        const columnsResponse = await templateAPI.getWithColumns(templateResponse.data.id);
        setColumns(columnsResponse.data.columns || []);
      }

      // Load data
      await loadData();

      // Load stats
      const statsResponse = await dataAPI.getStats();
      setStats(statsResponse.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadData = async () => {
    try {
      const response = await dataAPI.getAll({
        page: pagination.page,
        limit: pagination.limit,
        search: searchTerm,
      });
      setData(response.data);
      setPagination(prev => ({ ...prev, total: response.pagination.total }));
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setTimeout(loadData, 300); // Debounce
  };

  const handleAdd = () => {
    const initialData = {};
    columns.forEach(col => {
      if (col.default_value) {
        initialData[col.column_id] = col.default_value;
      }
    });
    setFormData(initialData);
    setFormErrors({});
    setShowAddModal(true);
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setFormData(entry.data);
    setFormErrors({});
    setShowEditModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this entry?')) return;

    try {
      await dataAPI.delete(id);
      loadData();
    } catch (error) {
      alert('Error deleting entry: ' + error.message);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) return;
    if (!confirm(`Delete ${selectedRows.length} entries?`)) return;

    try {
      await dataAPI.bulkDelete(selectedRows);
      setSelectedRows([]);
      loadData();
    } catch (error) {
      alert('Error deleting entries: ' + error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate
    const errors = validateEntry(formData, columns);
    if (errors) {
      setFormErrors(errors);
      return;
    }

    try {
      if (editingEntry) {
        await dataAPI.update(editingEntry.id, formData);
        setShowEditModal(false);
      } else {
        await dataAPI.create(formData, activeTemplate?.id);
        setShowAddModal(false);
      }
      setFormData({});
      setEditingEntry(null);
      loadData();
    } catch (error) {
      alert('Error saving entry: ' + error.message);
    }
  };

  const handleFieldChange = (columnId, value) => {
    setFormData(prev => ({ ...prev, [columnId]: value }));
    if (formErrors[columnId]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[columnId];
        return newErrors;
      });
    }
  };

  const handleExport = () => {
    exportAPI.exportCSV({
      templateId: activeTemplate?.id,
      search: searchTerm,
    });
  };

  const renderCellValue = (column, value) => {
    if (value === null || value === undefined || value === '') return '-';

    switch (column.type) {
      case 'date':
        return formatDate(value);
      case 'status':
        return <StatusBadge status={value} />;
      case 'priority':
        return <PriorityBadge priority={value} color={getPriorityColor(value, column.colors)} />;
      case 'tags':
        return (
          <div className="flex flex-wrap gap-1">
            {(Array.isArray(value) ? value : [value]).map((tag, i) => (
              <span key={i} className="badge badge-gray text-xs">
                {tag}
              </span>
            ))}
          </div>
        );
      case 'textarea':
        return <div className="max-w-xs truncate">{value}</div>;
      default:
        return value;
    }
  };

  const renderFormField = (column) => {
    const value = formData[column.column_id] || '';
    const error = formErrors[column.column_id];

    switch (column.type) {
      case 'textarea':
        return (
          <TextArea
            key={column.column_id}
            label={column.name}
            value={value}
            onChange={(e) => handleFieldChange(column.column_id, e.target.value)}
            required={column.required}
            error={error}
          />
        );
      case 'dropdown':
      case 'status':
        return (
          <Select
            key={column.column_id}
            label={column.name}
            value={value}
            onChange={(e) => handleFieldChange(column.column_id, e.target.value)}
            options={column.options || []}
            required={column.required}
            error={error}
          />
        );
      case 'number':
        return (
          <Input
            key={column.column_id}
            type="number"
            label={column.name}
            value={value}
            onChange={(e) => handleFieldChange(column.column_id, e.target.value)}
            required={column.required}
            error={error}
          />
        );
      case 'date':
        return (
          <Input
            key={column.column_id}
            type="date"
            label={column.name}
            value={value}
            onChange={(e) => handleFieldChange(column.column_id, e.target.value)}
            required={column.required}
            error={error}
          />
        );
      case 'tags':
        return (
          <Input
            key={column.column_id}
            type="text"
            label={`${column.name} (comma-separated)`}
            value={Array.isArray(value) ? value.join(', ') : value}
            onChange={(e) => handleFieldChange(column.column_id, e.target.value.split(',').map(t => t.trim()))}
            required={column.required}
            error={error}
          />
        );
      default:
        return (
          <Input
            key={column.column_id}
            type="text"
            label={column.name}
            value={value}
            onChange={(e) => handleFieldChange(column.column_id, e.target.value)}
            required={column.required}
            error={error}
          />
        );
    }
  };

  if (loading) return <Loading text="Loading dashboard..." />;

  if (!activeTemplate) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">No active template found. Please create a template first.</p>
        <Button onClick={() => window.location.href = '/columns'}>
          Go to Column Manager
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{activeTemplate.name}</h1>
          {activeTemplate.description && (
            <p className="text-gray-600 mt-1">{activeTemplate.description}</p>
          )}
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" size="sm" onClick={loadTemplateAndData}>
            <RefreshCw size={16} />
            Refresh
          </Button>
          <Button onClick={handleAdd}>
            <Plus size={18} />
            Add Entry
          </Button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card">
            <h3 className="text-sm font-medium text-gray-600">Total Entries</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
          </div>
          {Object.entries(stats.statusCounts).map(([status, count]) => (
            <div key={status} className="card">
              <h3 className="text-sm font-medium text-gray-600">{status}</h3>
              <p className="text-2xl font-bold text-gray-900 mt-1">{count}</p>
            </div>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="card">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={handleSearch}
                className="input pl-10"
              />
            </div>
          </div>
          <div className="flex gap-2">
            {selectedRows.length > 0 && (
              <Button variant="danger" size="sm" onClick={handleBulkDelete}>
                <Trash2 size={16} />
                Delete ({selectedRows.length})
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={handleExport}>
              <Download size={16} />
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="card p-0">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th className="w-12">
                  <input
                    type="checkbox"
                    checked={selectedRows.length === data.length && data.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedRows(data.map(d => d.id));
                      } else {
                        setSelectedRows([]);
                      }
                    }}
                  />
                </th>
                {columns.filter(col => col.visible).map(col => (
                  <th key={col.id} style={{ minWidth: col.display_width }}>
                    {col.name}
                  </th>
                ))}
                <th className="w-20">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 2} className="text-center py-8 text-gray-500">
                    No data found. Add your first entry to get started.
                  </td>
                </tr>
              ) : (
                data.map((entry) => (
                  <tr key={entry.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedRows.includes(entry.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedRows([...selectedRows, entry.id]);
                          } else {
                            setSelectedRows(selectedRows.filter(id => id !== entry.id));
                          }
                        }}
                      />
                    </td>
                    {columns.filter(col => col.visible).map(col => (
                      <td key={col.id}>
                        {renderCellValue(col, entry.data[col.column_id])}
                      </td>
                    ))}
                    <td>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(entry)}
                          className="text-primary-600 hover:text-primary-800"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.total > pagination.limit && (
          <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} entries
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page === 1}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page >= Math.ceil(pagination.total / pagination.limit)}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showAddModal || showEditModal}
        onClose={() => {
          setShowAddModal(false);
          setShowEditModal(false);
          setFormData({});
          setFormErrors({});
          setEditingEntry(null);
        }}
        title={editingEntry ? 'Edit Entry' : 'Add New Entry'}
        size="lg"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setShowAddModal(false);
                setShowEditModal(false);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingEntry ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {columns.map(renderFormField)}
        </form>
      </Modal>
    </div>
  );
};

export default Dashboard;
