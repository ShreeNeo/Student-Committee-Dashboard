import { initDatabase } from './database.js';
import { TemplateModel } from './templateModel.js';
import { DataModel } from './dataModel.js';

// Initialize database first
initDatabase();

// Sample data for Training Dashboard template
const trainingSampleData = [
    {
        priority: 'High',
        trainer: 'Sarah Johnson',
        course: 'React Advanced | Batch 15 | Main Campus',
        students: ['Alice Smith', 'Bob Chen', 'Carol Davis'],
        feedback: 'Students showed great engagement. Need more practice exercises for hooks.',
        actions: 'Prepare additional practice materials for React Hooks by next week',
        owner: 'Training Lead',
        due: '2024-01-15',
        status: 'Open',
    },
    {
        priority: 'Medium',
        trainer: 'Michael Brown',
        course: 'Python Basics | Batch 22 | Online',
        students: ['David Lee', 'Emma Wilson', 'Frank Zhang'],
        feedback: 'Good progress on data structures. Students requested more real-world examples.',
        actions: 'Create case study project for data structures module',
        owner: 'Curriculum Team',
        due: '2024-01-20',
        status: 'In Progress',
    },
    {
        priority: 'Low',
        trainer: 'Jennifer Martinez',
        course: 'JavaScript Fundamentals | Batch 18 | Downtown',
        students: ['Grace Kim', 'Henry Patel'],
        feedback: 'All students completed assignments on time. Excellent understanding of closures.',
        actions: 'No action required',
        owner: 'Training Lead',
        due: '2024-01-10',
        status: 'Done',
    },
    {
        priority: 'High',
        trainer: 'Robert Taylor',
        course: 'Full Stack Development | Batch 10 | Tech Hub',
        students: ['Iris Wang', 'Jack Murphy', 'Kelly Rodriguez', 'Lucas Anderson'],
        feedback: 'Backend integration challenges. Students need more time for API development.',
        actions: 'Schedule additional workshop session for REST API best practices',
        owner: 'Trainer Coach',
        due: '2024-01-18',
        status: 'Open',
    },
    {
        priority: 'Medium',
        trainer: 'Amanda White',
        course: 'Data Science Bootcamp | Batch 5 | Main Campus',
        students: ['Maria Garcia', 'Nathan Scott'],
        feedback: 'Strong mathematical foundation. Need better visualization examples.',
        actions: 'Update course materials with more chart examples using Matplotlib',
        owner: 'Curriculum Team',
        due: '2024-01-25',
        status: 'Open',
    },
];

// Sample data for Project Tracker template
const projectSampleData = [
    {
        project_name: 'Website Redesign',
        priority: 'High',
        status: 'In Progress',
        assigned_to: 'Design Team',
        department: 'Marketing',
        start_date: '2024-01-01',
        due_date: '2024-02-15',
        budget: 15000,
        description: 'Complete overhaul of company website with modern design and improved UX',
        tags: ['design', 'web', 'marketing'],
    },
    {
        project_name: 'Mobile App Development',
        priority: 'Critical',
        status: 'In Progress',
        assigned_to: 'Dev Team A',
        department: 'Engineering',
        start_date: '2023-12-01',
        due_date: '2024-03-01',
        budget: 50000,
        description: 'Native mobile application for iOS and Android',
        tags: ['mobile', 'ios', 'android'],
    },
    {
        project_name: 'Customer Portal',
        priority: 'Medium',
        status: 'Planning',
        assigned_to: 'Dev Team B',
        department: 'Engineering',
        start_date: '2024-02-01',
        due_date: '2024-04-30',
        budget: 30000,
        description: 'Self-service portal for customers to manage accounts',
        tags: ['web', 'portal', 'customer'],
    },
];

console.log('Seeding sample data...\n');

async function seedData() {
    try {
        // Get active template
        const activeTemplate = TemplateModel.getActive();

        if (!activeTemplate) {
            console.log('⚠️  No active template found. Please activate a template first.');
            console.log('Run: node backend/models/seedTemplates.js');
            return;
        }

        console.log(`📋 Active template: "${activeTemplate.name}"\n`);

        let sampleData = [];

        // Choose sample data based on template
        if (activeTemplate.name.includes('Training')) {
            sampleData = trainingSampleData;
        } else if (activeTemplate.name.includes('Project')) {
            sampleData = projectSampleData;
        } else {
            console.log('⚠️  No sample data available for this template type.');
            console.log('You can add sample data manually through the dashboard.\n');
            return;
        }

        // Check if data already exists
        const existingData = DataModel.getAll({ page: 1, limit: 1 });
        if (existingData.data.length > 0) {
            console.log('⚠️  Data already exists in the database.');
            console.log('Skipping sample data seed to avoid duplicates.\n');
            return;
        }

        // Insert sample data
        console.log(`Creating ${sampleData.length} sample entries...\n`);

        for (let i = 0; i < sampleData.length; i++) {
            const entry = sampleData[i];
            DataModel.create(entry, activeTemplate.id);
            console.log(`✓ Created entry ${i + 1}: ${entry.trainer || entry.project_name || 'Entry ' + (i + 1)}`);
        }

        console.log(`\n✓ Successfully created ${sampleData.length} sample entries!`);
        console.log('You can now view them in the dashboard at http://localhost:3000\n');
    } catch (error) {
        console.error('✗ Error seeding data:', error);
    }
}

seedData();
