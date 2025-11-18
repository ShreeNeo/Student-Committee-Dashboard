import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  GripVertical,
  Save,
  Eye,
  EyeOff,
  Palette,
  FileDown,
  FileUp,
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { templateAPI, columnAPI } from '../utils/api';
import Button from '../components/shared/Button';
import Modal from '../components/shared/Modal';
import Loading from '../components/shared/Loading';
import Input, { TextArea, Select } from '../components/shared/Input';

const COLUMN_TYPES = [
  { value: 'text', label: 'Text (single line)' },
  { value: 'textarea', label: 'Text Area (multi-line)' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'date', label: 'Date' },
  { value: 'number', label: 'Number' },
  { value: 'tags', label: 'Multi-select Tags' },
  { value: 'priority', label: 'Priority (with colors)' },
  { value: 'status', label: 'Status' },
];

const SortableColumn = ({ column, onEdit, onDelete, onToggleVisibility }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: column.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-4 hover:shadow-md transition-shadow"
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
        <GripVertical className="text-gray-400" size={20} />
      </div>

      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-gray-900">{column.name}</h3>
          <span className="badge badge-gray text-xs">{column.type}</span>
          {column.required && <span className="badge badge-danger text-xs">Required</span>}
        </div>
        {column.options && (
          <p className="text-sm text-gray-600 mt-1">
            Options: {column.options.join(', ')}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onToggleVisibility(column)}
          className={`p-2 rounded ${
            column.visible ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'
          }`}
          title={column.visible ? 'Visible' : 'Hidden'}
        >
          {column.visible ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
        <button
          onClick={() => onEdit(column)}
          className="p-2 text-primary-600 hover:bg-primary-50 rounded"
        >
          <Edit size={18} />
        </button>
        <button
          onClick={() => onDelete(column)}
          className="p-2 text-red-600 hover:bg-red-50 rounded"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

const ColumnManager = () => {
  const [columns, setColumns] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingColumn, setEditingColumn] = useState(null);
  const [columnForm, setColumnForm] = useState({
    name: '',
    type: 'text',
    required: false,
    options: '',
    colors: {},
    displayWidth: 150,
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [templatesRes, activeTemplateRes] = await Promise.all([
        templateAPI.getAll(),
        templateAPI.getActive(),
      ]);

      setTemplates(templatesRes.data);

      if (activeTemplateRes.data) {
        setActiveTemplate(activeTemplateRes.data);
        const columnsRes = await templateAPI.getWithColumns(activeTemplateRes.data.id);
        setColumns(columnsRes.data.columns || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = columns.findIndex((col) => col.id === active.id);
      const newIndex = columns.findIndex((col) => col.id === over.id);

      const newColumns = arrayMove(columns, oldIndex, newIndex);
      setColumns(newColumns);

      // Update positions on backend
      const positions = newColumns.map((col, index) => ({
        id: col.id,
        position: index,
      }));

      try {
        await columnAPI.reorder(positions);
      } catch (error) {
        console.error('Error updating positions:', error);
        alert('Error reordering columns');
        loadData(); // Reload on error
      }
    }
  };

  const handleAddColumn = () => {
    setEditingColumn(null);
    setColumnForm({
      name: '',
      type: 'text',
      required: false,
      options: '',
      colors: {},
      displayWidth: 150,
    });
    setShowColumnModal(true);
  };

  const handleEditColumn = (column) => {
    setEditingColumn(column);
    setColumnForm({
      name: column.name,
      type: column.type,
      required: column.required,
      options: column.options ? column.options.join(', ') : '',
      colors: column.colors || {},
      displayWidth: column.display_width || 150,
    });
    setShowColumnModal(true);
  };

  const handleSaveColumn = async () => {
    if (!columnForm.name.trim()) {
      alert('Column name is required');
      return;
    }

    const columnData = {
      name: columnForm.name,
      type: columnForm.type,
      required: columnForm.required,
      displayWidth: parseInt(columnForm.displayWidth) || 150,
      templateId: activeTemplate?.id,
      position: editingColumn ? editingColumn.position : columns.length,
    };

    // Parse options if needed
    if (['dropdown', 'status', 'priority'].includes(columnForm.type)) {
      columnData.options = columnForm.options
        .split(',')
        .map((opt) => opt.trim())
        .filter(Boolean);
    }

    // Add colors for priority
    if (columnForm.type === 'priority') {
      columnData.colors = columnForm.colors;
    }

    try {
      if (editingColumn) {
        await columnAPI.update(editingColumn.id, columnData);
      } else {
        await columnAPI.create(columnData);
      }

      setShowColumnModal(false);
      loadData();
    } catch (error) {
      console.error('Error saving column:', error);
      alert('Error saving column: ' + error.message);
    }
  };

  const handleDeleteColumn = async (column) => {
    if (!confirm(`Delete column "${column.name}"?`)) return;

    try {
      await columnAPI.delete(column.id);
      loadData();
    } catch (error) {
      console.error('Error deleting column:', error);
      alert('Error deleting column');
    }
  };

  const handleToggleVisibility = async (column) => {
    try {
      await columnAPI.update(column.id, {
        ...column,
        visible: !column.visible,
      });
      loadData();
    } catch (error) {
      console.error('Error toggling visibility:', error);
    }
  };

  const handleTemplateChange = async (templateId) => {
    try {
      await templateAPI.activate(templateId);
      loadData();
    } catch (error) {
      console.error('Error switching template:', error);
      alert('Error switching template');
    }
  };

  const handleExportConfig = () => {
    const config = {
      name: activeTemplate.name,
      columns: columns.map((col) => ({
        id: col.column_id,
        name: col.name,
        type: col.type,
        options: col.options,
        colors: col.colors,
        required: col.required,
        displayWidth: col.display_width,
      })),
    };

    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeTemplate.name.replace(/\s+/g, '_')}_config.json`;
    link.click();
  };

  if (loading) return <Loading text="Loading column manager..." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Column Manager</h1>
          <p className="text-gray-600 mt-1">
            Customize your dashboard columns and data structure
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleExportConfig}>
            <FileDown size={18} />
            Export Config
          </Button>
          <Button onClick={handleAddColumn}>
            <Plus size={18} />
            Add Column
          </Button>
        </div>
      </div>

      {/* Template Selector */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Active Template</h2>
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <Select
              label="Select Template"
              value={activeTemplate?.id || ''}
              onChange={(e) => handleTemplateChange(parseInt(e.target.value))}
            >
              <option value="">Select a template...</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name} {template.is_default ? '(Default)' : ''}
                </option>
              ))}
            </Select>
          </div>
          <Button
            variant="secondary"
            onClick={() => (window.location.href = '/import')}
          >
            View All Templates
          </Button>
        </div>
      </div>

      {/* Columns List */}
      {activeTemplate && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Columns ({columns.length})
            </h2>
            <p className="text-sm text-gray-600">
              Drag and drop to reorder columns
            </p>
          </div>

          {columns.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No columns defined yet.</p>
              <Button onClick={handleAddColumn} className="mt-4">
                Add Your First Column
              </Button>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={columns.map((col) => col.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  {columns.map((column) => (
                    <SortableColumn
                      key={column.id}
                      column={column}
                      onEdit={handleEditColumn}
                      onDelete={handleDeleteColumn}
                      onToggleVisibility={handleToggleVisibility}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      )}

      {/* Column Modal */}
      <Modal
        isOpen={showColumnModal}
        onClose={() => setShowColumnModal(false)}
        title={editingColumn ? 'Edit Column' : 'Add New Column'}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowColumnModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveColumn}>
              <Save size={18} />
              Save Column
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Column Name"
            value={columnForm.name}
            onChange={(e) =>
              setColumnForm({ ...columnForm, name: e.target.value })
            }
            required
            placeholder="e.g., Priority, Status, Due Date"
          />

          <Select
            label="Column Type"
            value={columnForm.type}
            onChange={(e) =>
              setColumnForm({ ...columnForm, type: e.target.value })
            }
            required
          >
            {COLUMN_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </Select>

          {['dropdown', 'status', 'priority'].includes(columnForm.type) && (
            <TextArea
              label="Options (comma-separated)"
              value={columnForm.options}
              onChange={(e) =>
                setColumnForm({ ...columnForm, options: e.target.value })
              }
              placeholder="e.g., High, Medium, Low"
              required
            />
          )}

          <Input
            label="Display Width (pixels)"
            type="number"
            value={columnForm.displayWidth}
            onChange={(e) =>
              setColumnForm({ ...columnForm, displayWidth: e.target.value })
            }
            min="100"
            max="500"
          />

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="required"
              checked={columnForm.required}
              onChange={(e) =>
                setColumnForm({ ...columnForm, required: e.target.checked })
              }
              className="rounded"
            />
            <label htmlFor="required" className="text-sm font-medium text-gray-700">
              Required field
            </label>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ColumnManager;
