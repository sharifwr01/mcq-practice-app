import fs from 'fs';
import { drizzle } from 'drizzle-orm/mysql2';
import { categories, questions } from './drizzle/schema.ts';

const db = drizzle(process.env.DATABASE_URL);

async function seedData() {
  try {
    console.log('Starting data seeding...');
    
    // Create sample categories
    console.log('Creating categories...');
    const categoryData = [
      { name: 'Programming', description: 'Programming languages and concepts' },
      { name: 'Web Development', description: 'HTML, CSS, JavaScript, and frameworks' },
      { name: 'Database', description: 'SQL, NoSQL, and database management' },
      { name: 'Algorithms', description: 'Data structures and algorithms' },
      { name: 'General Knowledge', description: 'General computer science knowledge' },
    ];
    
    for (const cat of categoryData) {
      await db.insert(categories).values(cat);
    }
    console.log('Categories created successfully!');
    
    // Load and import questions from JSON
    console.log('Loading questions from JSON...');
    const questionsJson = JSON.parse(fs.readFileSync('./sample-questions.json', 'utf-8'));
    
    // Assign random categories to questions
    const categoryIds = [1, 2, 3, 4, 5];
    const questionsWithCategories = questionsJson.map((q, index) => ({
      ...q,
      categoryId: categoryIds[index % categoryIds.length],
    }));
    
    console.log(`Importing ${questionsWithCategories.length} questions...`);
    await db.insert(questions).values(questionsWithCategories);
    
    console.log('Data seeding completed successfully!');
    console.log(`- ${categoryData.length} categories created`);
    console.log(`- ${questionsWithCategories.length} questions imported`);
    
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

seedData();
