/**
 * Skills data — grouped by domain.
 * No percentage bars. Each skill includes what it's used for.
 */
export const skillGroups = [
  {
    id: 'frontend',
    label: 'Frontend',
    skills: [
      { name: 'React', use: 'Interactive production web apps and SPAs' },
      { name: 'JavaScript', use: 'Core language for web and Node.js development' },
      { name: 'HTML & CSS', use: 'Semantic markup and custom styling systems' },
      { name: 'Flutter', use: 'Cross-platform mobile apps (Android + iOS)' },
      { name: 'Dart', use: 'Flutter application development' },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    skills: [
      { name: 'Node.js', use: 'REST API servers and backend services' },
      { name: 'Express', use: 'HTTP API routing and middleware' },
      { name: 'Fastify', use: 'High-performance Node.js server framework' },
      { name: 'Python', use: 'AI/ML tooling, scripting, and data processing' },
      { name: 'REST APIs', use: 'Designing and consuming HTTP APIs' },
      { name: 'Socket.io', use: 'Real-time bidirectional communication' },
    ],
  },
  {
    id: 'data-cloud',
    label: 'Data & Cloud',
    skills: [
      { name: 'MongoDB', use: 'Document database for flexible schemas' },
      { name: 'Firebase', use: 'Real-time database, auth, and cloud storage' },
      { name: 'Firestore', use: 'Real-time NoSQL database with security rules' },
      { name: 'Cloudinary', use: 'Cloud-based image and media management' },
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile',
    skills: [
      { name: 'Android (Java)', use: 'Native Android app development' },
      { name: 'Flutter', use: 'Cross-platform mobile with a single codebase' },
      { name: 'BLE (Bluetooth LE)', use: 'Low-energy device communication on Android' },
    ],
  },
  {
    id: 'ai-tools',
    label: 'AI & Tooling',
    skills: [
      { name: 'LangChain', use: 'LLM orchestration and RAG pipelines' },
      { name: 'OpenAI API', use: 'Language model integration' },
      { name: 'Streamlit', use: 'Rapid AI/data application prototyping' },
      { name: 'Godot Engine', use: '3D/2D game development with GDScript' },
    ],
  },
  {
    id: 'engineering',
    label: 'Engineering',
    skills: [
      { name: 'Git & GitHub', use: 'Version control and open-source collaboration' },
      { name: 'Vercel', use: 'Frontend and serverless function deployment' },
      { name: 'Vite', use: 'Modern frontend build tooling' },
      { name: 'REST API Design', use: 'Designing clean, predictable API contracts' },
    ],
  },
];
