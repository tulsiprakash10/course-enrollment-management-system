const dotenv = require('dotenv');
const { ensureDataFiles, readData, writeData, withLock } = require('../utils/fileStorage');

dotenv.config();

const SAMPLE_COURSES = [
  {
    _id: 'course-01-fullstack-web',
    title: 'Full Stack Web Development',
    description:
      'Build responsive, production-ready web applications from scratch using HTML, CSS, JavaScript, React, and Node.js with REST APIs.',
    instructor: 'Prof. Ananya Kulkarni',
    category: 'Technology',
    level: 'Beginner',
    duration: '8 weeks',
    keywords: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'web development'],
    capacity: 30,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-10T09:00:00.000Z'
  },
  {
    _id: 'course-02-machine-learning',
    title: 'Machine Learning Fundamentals',
    description:
      'Understand supervised and unsupervised learning algorithms, feature engineering, model evaluation, and real-world prediction systems using Python.',
    instructor: 'Dr. Vikram Deshmukh',
    category: 'AI & ML',
    level: 'Intermediate',
    duration: '10 weeks',
    keywords: ['Python', 'machine learning', 'AI', 'algorithms', 'prediction'],
    capacity: 25,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-11T09:00:00.000Z'
  },
  {
    _id: 'course-03-data-analytics',
    title: 'Data Analytics with Python',
    description:
      'Learn how to clean, analyze, and visualize datasets using Python, Pandas, NumPy, and core statistical techniques.',
    instructor: 'Prof. Neha Joshi',
    category: 'Data Science',
    level: 'Beginner',
    duration: '6 weeks',
    keywords: ['Python', 'Pandas', 'NumPy', 'statistics', 'data visualization'],
    capacity: 35,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-12T09:00:00.000Z'
  },
  {
    _id: 'course-04-cybersecurity',
    title: 'Cybersecurity Essentials',
    description:
      'Explore network security, threat modeling, encryption fundamentals, and ethical hacking practices to protect modern systems.',
    instructor: 'Prof. Rajesh Nair',
    category: 'Security',
    level: 'Beginner',
    duration: '7 weeks',
    keywords: ['cybersecurity', 'networking', 'ethical hacking', 'encryption'],
    capacity: 25,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-13T09:00:00.000Z'
  },
  {
    _id: 'course-05-cloud-aws',
    title: 'Cloud Computing with AWS',
    description:
      'Master cloud architecture, EC2, S3, IAM, serverless deployment, and DevOps workflows on Amazon Web Services.',
    instructor: 'Dr. Siddharth Rao',
    category: 'Cloud Computing',
    level: 'Intermediate',
    duration: '8 weeks',
    keywords: ['AWS', 'cloud', 'deployment', 'servers', 'DevOps'],
    capacity: 30,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-14T09:00:00.000Z'
  },
  {
    _id: 'course-06-mobile-app-dev',
    title: 'Mobile App Development',
    description:
      'Design and build cross-platform and native mobile applications using Android, Kotlin, and Flutter with clean UI state management.',
    instructor: 'Prof. Kavita Menon',
    category: 'Development',
    level: 'Intermediate',
    duration: '9 weeks',
    keywords: ['Android', 'Flutter', 'Kotlin', 'mobile applications'],
    capacity: 25,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-15T09:00:00.000Z'
  },
  {
    _id: 'course-07-ui-ux-design',
    title: 'UI/UX Design Fundamentals',
    description:
      'Learn user research, wireframing, interactive prototyping, and visual design systems using Figma.',
    instructor: 'Ms. Priya Iyer',
    category: 'Design',
    level: 'Beginner',
    duration: '5 weeks',
    keywords: ['UI', 'UX', 'Figma', 'wireframes', 'prototyping'],
    capacity: 30,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-16T09:00:00.000Z'
  },
  {
    _id: 'course-08-python-beginners',
    title: 'Python Programming for Beginners',
    description:
      'Start coding with Python from day one: variables, conditionals, loops, functions, and problem-solving exercises.',
    instructor: 'Prof. Arjun Verma',
    category: 'Programming',
    level: 'Beginner',
    duration: '4 weeks',
    keywords: ['Python', 'coding', 'programming', 'loops', 'functions'],
    capacity: 40,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-17T09:00:00.000Z'
  },
  {
    _id: 'course-09-dbms',
    title: 'Database Management Systems',
    description:
      'Study relational database design, ER modeling, normalization, indexing, transactions, and complex SQL queries.',
    instructor: 'Dr. Meera Krishnan',
    category: 'Computer Science',
    level: 'Intermediate',
    duration: '8 weeks',
    keywords: ['SQL', 'database', 'DBMS', 'normalization', 'queries'],
    capacity: 35,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-18T09:00:00.000Z'
  },
  {
    _id: 'course-10-generative-ai',
    title: 'Generative AI and Prompt Engineering',
    description:
      'Learn how large language models work and craft effective prompts for Gemini, ChatGPT, and AI-powered workflows.',
    instructor: 'Dr. Rohan Kapoor',
    category: 'Artificial Intelligence',
    level: 'Beginner',
    duration: '6 weeks',
    keywords: ['Generative AI', 'Gemini', 'LLM', 'ChatGPT', 'prompts'],
    capacity: 30,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-19T09:00:00.000Z'
  },
  {
    _id: 'course-11-digital-marketing',
    title: 'Digital Marketing Fundamentals',
    description:
      'Build practical skills in search engine optimization (SEO), social media campaigns, branding, and online advertising.',
    instructor: 'Ms. Sneha Chatterjee',
    category: 'Marketing',
    level: 'Beginner',
    duration: '5 weeks',
    keywords: ['SEO', 'social media', 'marketing', 'branding', 'advertising'],
    capacity: 30,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-20T09:00:00.000Z'
  },
  {
    _id: 'course-12-java-oop',
    title: 'Java Programming and OOP',
    description:
      'Master object-oriented programming in Java including classes, objects, inheritance, polymorphism, and exception handling.',
    instructor: 'Prof. Deepak Sharma',
    category: 'Programming',
    level: 'Intermediate',
    duration: '7 weeks',
    keywords: ['Java', 'OOP', 'classes', 'objects', 'inheritance'],
    capacity: 35,
    enrolledCount: 0,
    availability: true,
    createdAt: '2026-01-21T09:00:00.000Z'
  }
];

const seedCourses = async () => {
  await ensureDataFiles();

  let addedCount = 0;

  await withLock(async () => {
    const existingCourses = await readData('courses');
    const existingIds = new Set(existingCourses.map((c) => c._id));

    for (const sample of SAMPLE_COURSES) {
      if (!existingIds.has(sample._id)) {
        existingCourses.push({ ...sample });
        addedCount += 1;
      }
    }

    if (addedCount > 0) {
      await writeData('courses', existingCourses);
    }
  });

  console.log(
    addedCount > 0
      ? `Seeded ${addedCount} sample course(s) successfully.`
      : 'All 12 sample courses already exist. No duplicates added.'
  );

  return addedCount;
};

if (require.main === module) {
  seedCourses()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Failed to seed courses:', error.message);
      process.exit(1);
    });
}

module.exports = { seedCourses, SAMPLE_COURSES };
