import { initDatabase } from './database.js';
import { TemplateModel } from './templateModel.js';

// Initialize database first
initDatabase();

// Preset templates
const templates = [
    {
        name: 'Training Dashboard',
        description: 'Track training sessions, feedback, and action items',
        isActive: true,
        isDefault: true,
        config: {
            name: 'Training Dashboard',
            columns: [
                {
                    id: 'priority',
                    name: 'Priority',
                    type: 'priority',
                    options: ['High', 'Medium', 'Low', 'None'],
                    colors: {
                        High: '#ef4444',
                        Medium: '#f59e0b',
                        Low: '#eab308',
                        None: '#22c55e'
                    },
                    required: true,
                    position: 0
                },
                {
                    id: 'trainer',
                    name: 'Trainer',
                    type: 'text',
                    required: true,
                    position: 1
                },
                {
                    id: 'course',
                    name: 'Course | Batch | Venue',
                    type: 'text',
                    required: true,
                    position: 2,
                    displayWidth: 250
                },
                {
                    id: 'students',
                    name: 'Students (sample)',
                    type: 'tags',
                    required: false,
                    position: 3,
                    displayWidth: 200
                },
                {
                    id: 'feedback',
                    name: 'Key feedback',
                    type: 'textarea',
                    required: false,
                    position: 4,
                    displayWidth: 250
                },
                {
                    id: 'actions',
                    name: 'Action items',
                    type: 'textarea',
                    required: false,
                    position: 5,
                    displayWidth: 250
                },
                {
                    id: 'owner',
                    name: 'Owner',
                    type: 'dropdown',
                    options: ['Training Lead', 'Trainer Coach', 'Operations', 'Curriculum Team'],
                    required: false,
                    position: 6
                },
                {
                    id: 'due',
                    name: 'Due',
                    type: 'date',
                    required: false,
                    position: 7
                },
                {
                    id: 'status',
                    name: 'Status',
                    type: 'status',
                    options: ['Open', 'Done'],
                    required: true,
                    defaultValue: 'Open',
                    position: 8
                }
            ]
        }
    },
    {
        name: 'Project Tracker',
        description: 'Track projects, milestones, and deliverables',
        isActive: false,
        isDefault: false,
        config: {
            name: 'Project Tracker',
            columns: [
                {
                    id: 'project_name',
                    name: 'Project Name',
                    type: 'text',
                    required: true,
                    position: 0,
                    displayWidth: 200
                },
                {
                    id: 'priority',
                    name: 'Priority',
                    type: 'priority',
                    options: ['Critical', 'High', 'Medium', 'Low'],
                    colors: {
                        Critical: '#dc2626',
                        High: '#ef4444',
                        Medium: '#f59e0b',
                        Low: '#22c55e'
                    },
                    required: true,
                    position: 1
                },
                {
                    id: 'status',
                    name: 'Status',
                    type: 'status',
                    options: ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'],
                    required: true,
                    defaultValue: 'Planning',
                    position: 2
                },
                {
                    id: 'assigned_to',
                    name: 'Assigned To',
                    type: 'text',
                    required: true,
                    position: 3
                },
                {
                    id: 'department',
                    name: 'Department',
                    type: 'dropdown',
                    options: ['Engineering', 'Design', 'Marketing', 'Sales', 'Operations'],
                    required: false,
                    position: 4
                },
                {
                    id: 'start_date',
                    name: 'Start Date',
                    type: 'date',
                    required: false,
                    position: 5
                },
                {
                    id: 'due_date',
                    name: 'Due Date',
                    type: 'date',
                    required: true,
                    position: 6
                },
                {
                    id: 'budget',
                    name: 'Budget',
                    type: 'number',
                    required: false,
                    position: 7
                },
                {
                    id: 'description',
                    name: 'Description',
                    type: 'textarea',
                    required: false,
                    position: 8,
                    displayWidth: 300
                },
                {
                    id: 'tags',
                    name: 'Tags',
                    type: 'tags',
                    required: false,
                    position: 9
                }
            ]
        }
    },
    {
        name: 'Issue Tracker',
        description: 'Track bugs, issues, and feature requests',
        isActive: false,
        isDefault: false,
        config: {
            name: 'Issue Tracker',
            columns: [
                {
                    id: 'issue_id',
                    name: 'Issue ID',
                    type: 'text',
                    required: true,
                    position: 0
                },
                {
                    id: 'title',
                    name: 'Title',
                    type: 'text',
                    required: true,
                    position: 1,
                    displayWidth: 250
                },
                {
                    id: 'type',
                    name: 'Type',
                    type: 'dropdown',
                    options: ['Bug', 'Feature', 'Enhancement', 'Documentation'],
                    required: true,
                    position: 2
                },
                {
                    id: 'priority',
                    name: 'Priority',
                    type: 'priority',
                    options: ['Critical', 'High', 'Medium', 'Low'],
                    colors: {
                        Critical: '#dc2626',
                        High: '#ef4444',
                        Medium: '#f59e0b',
                        Low: '#22c55e'
                    },
                    required: true,
                    position: 3
                },
                {
                    id: 'status',
                    name: 'Status',
                    type: 'status',
                    options: ['New', 'In Progress', 'Testing', 'Done', 'Closed'],
                    required: true,
                    defaultValue: 'New',
                    position: 4
                },
                {
                    id: 'reporter',
                    name: 'Reporter',
                    type: 'text',
                    required: true,
                    position: 5
                },
                {
                    id: 'assignee',
                    name: 'Assignee',
                    type: 'text',
                    required: false,
                    position: 6
                },
                {
                    id: 'description',
                    name: 'Description',
                    type: 'textarea',
                    required: true,
                    position: 7,
                    displayWidth: 300
                },
                {
                    id: 'created_date',
                    name: 'Created Date',
                    type: 'date',
                    required: false,
                    position: 8
                },
                {
                    id: 'labels',
                    name: 'Labels',
                    type: 'tags',
                    required: false,
                    position: 9
                }
            ]
        }
    },
    {
        name: 'Event Management',
        description: 'Manage events, attendees, and logistics',
        isActive: false,
        isDefault: false,
        config: {
            name: 'Event Management',
            columns: [
                {
                    id: 'event_name',
                    name: 'Event Name',
                    type: 'text',
                    required: true,
                    position: 0,
                    displayWidth: 200
                },
                {
                    id: 'event_date',
                    name: 'Event Date',
                    type: 'date',
                    required: true,
                    position: 1
                },
                {
                    id: 'venue',
                    name: 'Venue',
                    type: 'text',
                    required: true,
                    position: 2,
                    displayWidth: 180
                },
                {
                    id: 'capacity',
                    name: 'Capacity',
                    type: 'number',
                    required: false,
                    position: 3
                },
                {
                    id: 'attendees',
                    name: 'Registered Attendees',
                    type: 'number',
                    required: false,
                    position: 4
                },
                {
                    id: 'status',
                    name: 'Status',
                    type: 'status',
                    options: ['Planning', 'Confirmed', 'Ongoing', 'Completed', 'Cancelled'],
                    required: true,
                    defaultValue: 'Planning',
                    position: 5
                },
                {
                    id: 'organizer',
                    name: 'Organizer',
                    type: 'text',
                    required: true,
                    position: 6
                },
                {
                    id: 'budget',
                    name: 'Budget',
                    type: 'number',
                    required: false,
                    position: 7
                },
                {
                    id: 'notes',
                    name: 'Notes',
                    type: 'textarea',
                    required: false,
                    position: 8,
                    displayWidth: 250
                },
                {
                    id: 'categories',
                    name: 'Categories',
                    type: 'tags',
                    required: false,
                    position: 9
                }
            ]
        }
    },
    {
        name: 'CRM / Contact Manager',
        description: 'Manage contacts, leads, and customer relationships',
        isActive: false,
        isDefault: false,
        config: {
            name: 'CRM / Contact Manager',
            columns: [
                {
                    id: 'name',
                    name: 'Name',
                    type: 'text',
                    required: true,
                    position: 0,
                    displayWidth: 180
                },
                {
                    id: 'company',
                    name: 'Company',
                    type: 'text',
                    required: false,
                    position: 1,
                    displayWidth: 150
                },
                {
                    id: 'email',
                    name: 'Email',
                    type: 'text',
                    required: true,
                    position: 2,
                    displayWidth: 200
                },
                {
                    id: 'phone',
                    name: 'Phone',
                    type: 'text',
                    required: false,
                    position: 3
                },
                {
                    id: 'status',
                    name: 'Status',
                    type: 'status',
                    options: ['Lead', 'Contacted', 'Qualified', 'Customer', 'Lost'],
                    required: true,
                    defaultValue: 'Lead',
                    position: 4
                },
                {
                    id: 'priority',
                    name: 'Priority',
                    type: 'priority',
                    options: ['Hot', 'Warm', 'Cold'],
                    colors: {
                        Hot: '#ef4444',
                        Warm: '#f59e0b',
                        Cold: '#3b82f6'
                    },
                    required: false,
                    position: 5
                },
                {
                    id: 'source',
                    name: 'Source',
                    type: 'dropdown',
                    options: ['Website', 'Referral', 'Social Media', 'Email Campaign', 'Event', 'Other'],
                    required: false,
                    position: 6
                },
                {
                    id: 'last_contact',
                    name: 'Last Contact',
                    type: 'date',
                    required: false,
                    position: 7
                },
                {
                    id: 'notes',
                    name: 'Notes',
                    type: 'textarea',
                    required: false,
                    position: 8,
                    displayWidth: 250
                },
                {
                    id: 'tags',
                    name: 'Tags',
                    type: 'tags',
                    required: false,
                    position: 9
                }
            ]
        }
    },
    {
        name: 'Inventory Management',
        description: 'Track inventory, stock levels, and orders',
        isActive: false,
        isDefault: false,
        config: {
            name: 'Inventory Management',
            columns: [
                {
                    id: 'sku',
                    name: 'SKU',
                    type: 'text',
                    required: true,
                    position: 0
                },
                {
                    id: 'product_name',
                    name: 'Product Name',
                    type: 'text',
                    required: true,
                    position: 1,
                    displayWidth: 200
                },
                {
                    id: 'category',
                    name: 'Category',
                    type: 'dropdown',
                    options: ['Electronics', 'Furniture', 'Supplies', 'Equipment', 'Other'],
                    required: false,
                    position: 2
                },
                {
                    id: 'quantity',
                    name: 'Quantity',
                    type: 'number',
                    required: true,
                    position: 3
                },
                {
                    id: 'reorder_level',
                    name: 'Reorder Level',
                    type: 'number',
                    required: false,
                    position: 4
                },
                {
                    id: 'unit_price',
                    name: 'Unit Price',
                    type: 'number',
                    required: false,
                    position: 5
                },
                {
                    id: 'status',
                    name: 'Status',
                    type: 'status',
                    options: ['In Stock', 'Low Stock', 'Out of Stock', 'Discontinued'],
                    required: true,
                    defaultValue: 'In Stock',
                    position: 6
                },
                {
                    id: 'supplier',
                    name: 'Supplier',
                    type: 'text',
                    required: false,
                    position: 7
                },
                {
                    id: 'last_restock',
                    name: 'Last Restock',
                    type: 'date',
                    required: false,
                    position: 8
                },
                {
                    id: 'notes',
                    name: 'Notes',
                    type: 'textarea',
                    required: false,
                    position: 9,
                    displayWidth: 200
                }
            ]
        }
    }
];

// Seed templates
console.log('Seeding preset templates...\n');

for (const templateData of templates) {
    try {
        const existing = TemplateModel.getAll().find(t => t.name === templateData.name);

        if (existing) {
            console.log(`⚠️  Template "${templateData.name}" already exists, skipping...`);
        } else {
            TemplateModel.create(templateData);
            console.log(`✓ Created template: "${templateData.name}"`);
        }
    } catch (error) {
        console.error(`✗ Error creating template "${templateData.name}":`, error.message);
    }
}

console.log('\n✓ Template seeding completed!');
console.log(`Total templates in database: ${TemplateModel.getAll().length}\n`);
