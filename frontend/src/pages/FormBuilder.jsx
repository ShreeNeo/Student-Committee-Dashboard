import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Link as LinkIcon, Copy, ExternalLink, Eye } from 'lucide-react';
import { formAPI, templateAPI } from '../utils/api';
import Button from '../components/shared/Button';
import Modal from '../components/shared/Modal';
import Loading from '../components/shared/Loading';
import Input, { TextArea, Select } from '../components/shared/Input';
import Badge from '../components/shared/Badge';

const FormBuilder = () => {
  const [forms, setForms] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [editingForm, setEditingForm] = useState(null);
  const [selectedForm, setSelectedForm] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    thankYouMessage: 'Thank you for your submission!',
    selectedColumns: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [formsRes, templatesRes, activeRes] = await Promise.all([
        formAPI.getAll(),
        templateAPI.getAll(),
        templateAPI.getActive(),
      ]);

      setForms(formsRes.data);
      setTemplates(templatesRes.data);

      if (activeRes.data) {
        setActiveTemplate(activeRes.data);
        const columnsRes = await templateAPI.getWithColumns(activeRes.data.id);
        setColumns(columnsRes.data.columns || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateForm = () => {
    setEditingForm(null);
    setFormData({
      name: '',
      description: '',
      thankYouMessage: 'Thank you for your submission!',
      selectedColumns: columns.map((col) => col.column_id),
    });
    setShowFormModal(true);
  };

  const handleEditForm = (form) => {
    setEditingForm(form);
    setFormData({
      name: form.name,
      description: form.description || '',
      thankYouMessage: form.thank_you_message,
      selectedColumns: form.columnConfig.map((col) => col.id),
    });
    setShowFormModal(true);
  };

  const handleSaveForm = async () => {
    if (!formData.name.trim()) {
      alert('Form name is required');
      return;
    }

    const columnConfig = columns
      .filter((col) => formData.selectedColumns.includes(col.column_id))
      .map((col) => ({
        id: col.column_id,
        name: col.name,
        type: col.type,
        required: col.required,
        options: col.options,
      }));

    const payload = {
      name: formData.name,
      description: formData.description,
      templateId: activeTemplate?.id,
      columnConfig,
      thankYouMessage: formData.thankYouMessage,
      isActive: true,
    };

    try {
      if (editingForm) {
        await formAPI.update(editingForm.id, payload);
      } else {
        await formAPI.create(payload);
      }

      setShowFormModal(false);
      loadData();
    } catch (error) {
      alert('Error saving form: ' + error.message);
    }
  };

  const handleDeleteForm = async (id) => {
    if (!confirm('Delete this form?')) return;

    try {
      await formAPI.delete(id);
      loadData();
    } catch (error) {
      alert('Error deleting form: ' + error.message);
    }
  };

  const handleViewSubmissions = async (form) => {
    setSelectedForm(form);

    try {
      const result = await formAPI.getSubmissions(form.id);
      setSubmissions(result.data);
      setShowSubmissionsModal(true);
    } catch (error) {
      alert('Error loading submissions: ' + error.message);
    }
  };

  const handleCopyLink = (formId) => {
    const url = `${window.location.origin}/form/${formId}`;
    navigator.clipboard.writeText(url);
    alert('Form link copied to clipboard!');
  };

  const handleOpenForm = (formId) => {
    window.open(`/form/${formId}`, '_blank');
  };

  const handleImportSubmissions = async (formId) => {
    const pendingSubmissions = submissions.filter((sub) => !sub.imported);

    if (pendingSubmissions.length === 0) {
      alert('No pending submissions to import');
      return;
    }

    if (!confirm(`Import ${pendingSubmissions.length} submissions?`)) return;

    try {
      await formAPI.importSubmissions(
        formId,
        pendingSubmissions.map((sub) => sub.id)
      );
      alert('Submissions imported successfully!');
      setShowSubmissionsModal(false);
      loadData();
    } catch (error) {
      alert('Error importing submissions: ' + error.message);
    }
  };

  if (loading) return <Loading text="Loading forms..." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Form Builder</h1>
          <p className="text-gray-600 mt-1">
            Create shareable forms for data collection
          </p>
        </div>
        <Button onClick={handleCreateForm} disabled={!activeTemplate}>
          <Plus size={18} />
          Create Form
        </Button>
      </div>

      {/* Forms List */}
      {forms.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600 mb-4">No forms created yet.</p>
          <Button onClick={handleCreateForm} disabled={!activeTemplate}>
            Create Your First Form
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {forms.map((form) => (
            <div key={form.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {form.name}
                  </h3>
                  {form.description && (
                    <p className="text-sm text-gray-600 mt-1">{form.description}</p>
                  )}
                </div>
                {form.isActive ? (
                  <Badge variant="success">Active</Badge>
                ) : (
                  <Badge variant="gray">Inactive</Badge>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="font-medium">Fields:</span>
                  <span>{form.columnConfig.length}</span>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="font-medium">Submissions:</span>
                  <span>{form.submissions_count || 0}</span>
                </div>

                <div className="pt-3 border-t border-gray-200 flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleCopyLink(form.form_id)}
                  >
                    <Copy size={16} />
                    Copy Link
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleOpenForm(form.form_id)}
                  >
                    <ExternalLink size={16} />
                    Open
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleViewSubmissions(form)}
                  >
                    <Eye size={16} />
                    Submissions
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditForm(form)}
                  >
                    <Edit size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteForm(form.id)}
                  >
                    <Trash2 size={16} className="text-red-600" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        title={editingForm ? 'Edit Form' : 'Create New Form'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowFormModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveForm}>
              {editingForm ? 'Update' : 'Create'} Form
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Form Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <TextArea
            label="Description"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
          />

          <TextArea
            label="Thank You Message"
            value={formData.thankYouMessage}
            onChange={(e) =>
              setFormData({ ...formData, thankYouMessage: e.target.value })
            }
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Fields
            </label>
            <div className="space-y-2 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-3">
              {columns.map((col) => (
                <div key={col.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`col-${col.id}`}
                    checked={formData.selectedColumns.includes(col.column_id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({
                          ...formData,
                          selectedColumns: [
                            ...formData.selectedColumns,
                            col.column_id,
                          ],
                        });
                      } else {
                        setFormData({
                          ...formData,
                          selectedColumns: formData.selectedColumns.filter(
                            (id) => id !== col.column_id
                          ),
                        });
                      }
                    }}
                  />
                  <label htmlFor={`col-${col.id}`} className="text-sm text-gray-700">
                    {col.name}
                    {col.required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Submissions Modal */}
      <Modal
        isOpen={showSubmissionsModal}
        onClose={() => setShowSubmissionsModal(false)}
        title={`Submissions: ${selectedForm?.name}`}
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowSubmissionsModal(false)}>
              Close
            </Button>
            {selectedForm && (
              <Button onClick={() => handleImportSubmissions(selectedForm.id)}>
                Import to Dashboard
              </Button>
            )}
          </>
        }
      >
        {submissions.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No submissions yet
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  {selectedForm?.columnConfig.map((col) => (
                    <th key={col.id}>{col.name}</th>
                  ))}
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr key={sub.id}>
                    <td className="text-sm">
                      {new Date(sub.created_at).toLocaleString()}
                    </td>
                    {selectedForm?.columnConfig.map((col) => (
                      <td key={col.id}>{sub.data[col.id] || '-'}</td>
                    ))}
                    <td>
                      {sub.imported ? (
                        <Badge variant="success">Imported</Badge>
                      ) : (
                        <Badge variant="warning">Pending</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default FormBuilder;
