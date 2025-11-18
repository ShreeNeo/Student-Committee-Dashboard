import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { formAPI } from '../utils/api';
import Button from '../components/shared/Button';
import Loading from '../components/shared/Loading';
import Input, { TextArea, Select } from '../components/shared/Input';

const PublicForm = () => {
  const { formId } = useParams();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadForm();
  }, [formId]);

  const loadForm = async () => {
    try {
      setLoading(true);
      const result = await formAPI.getPublicForm(formId);

      if (result.success) {
        setForm(result.data);
        // Initialize form data with empty values
        const initialData = {};
        result.data.columnConfig.forEach((col) => {
          initialData[col.id] = '';
        });
        setFormData(initialData);
      } else {
        setError('Form not found');
      }
    } catch (err) {
      setError(err.message || 'Failed to load form');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    form.columnConfig.forEach((col) => {
      if (col.required && !formData[col.id]) {
        newErrors[col.id] = `${col.name} is required`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const result = await formAPI.submitForm(formId, formData);

      if (result.success) {
        setSubmitted(true);
      }
    } catch (err) {
      alert('Error submitting form: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFieldChange = (fieldId, value) => {
    setFormData({ ...formData, [fieldId]: value });
    if (errors[fieldId]) {
      setErrors({ ...errors, [fieldId]: null });
    }
  };

  const renderField = (col) => {
    const value = formData[col.id] || '';
    const error = errors[col.id];

    switch (col.type) {
      case 'textarea':
        return (
          <TextArea
            key={col.id}
            label={col.name}
            value={value}
            onChange={(e) => handleFieldChange(col.id, e.target.value)}
            required={col.required}
            error={error}
          />
        );

      case 'dropdown':
      case 'status':
      case 'priority':
        return (
          <Select
            key={col.id}
            label={col.name}
            value={value}
            onChange={(e) => handleFieldChange(col.id, e.target.value)}
            options={col.options || []}
            required={col.required}
            error={error}
          />
        );

      case 'number':
        return (
          <Input
            key={col.id}
            type="number"
            label={col.name}
            value={value}
            onChange={(e) => handleFieldChange(col.id, e.target.value)}
            required={col.required}
            error={error}
          />
        );

      case 'date':
        return (
          <Input
            key={col.id}
            type="date"
            label={col.name}
            value={value}
            onChange={(e) => handleFieldChange(col.id, e.target.value)}
            required={col.required}
            error={error}
          />
        );

      case 'tags':
        return (
          <Input
            key={col.id}
            type="text"
            label={`${col.name} (comma-separated)`}
            value={Array.isArray(value) ? value.join(', ') : value}
            onChange={(e) =>
              handleFieldChange(
                col.id,
                e.target.value.split(',').map((t) => t.trim())
              )
            }
            required={col.required}
            error={error}
          />
        );

      default:
        return (
          <Input
            key={col.id}
            type="text"
            label={col.name}
            value={value}
            onChange={(e) => handleFieldChange(col.id, e.target.value)}
            required={col.required}
            error={error}
          />
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loading text="Loading form..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="card max-w-md w-full text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error</h1>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="card max-w-md w-full text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Submission Successful!
          </h1>
          <p className="text-gray-600 mb-6">
            {form.settings?.thankYouMessage || 'Thank you for your submission!'}
          </p>
          <Button onClick={() => window.location.reload()}>
            Submit Another Response
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="card">
          {/* Header */}
          <div className="border-b border-gray-200 pb-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-900">{form.name}</h1>
            {form.description && (
              <p className="text-gray-600 mt-2">{form.description}</p>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {form.columnConfig.map(renderField)}

            <div className="pt-6 border-t border-gray-200">
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? 'Submitting...' : 'Submit'}
              </Button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-500">
            Powered by Action Dashboard
          </p>
        </div>
      </div>
    </div>
  );
};

export default PublicForm;
