/**
 * Project data — single source of truth for all project information.
 * Add a new project here and it automatically appears throughout the portfolio.
 *
 * featured: true → appears on homepage (max 3 recommended)
 * status: 'live' | 'archived' | 'development' | 'open-source'
 * category: 'web' | 'mobile' | 'ai' | 'game' | 'embedded'
 */

import medishare from '../projectAssets/medishare.png';
import chitchat from '../projectAssets/chitchat.png';
import weathertap from '../projectAssets/weathertap.jpg';
import swordfight from '../projectAssets/swordfight.png';
import vehicleExp from '../projectAssets/vehicleExpresso.png';
import neighborly from '../projectAssets/neighborly.png';
import pdfExp from '../projectAssets/pdfExp.png';
import bleAdvertiser from '../projectAssets/bleAdvertiser.png';

const projects = [
  {
    id: 1,
    slug: 'medishare',
    title: 'MediShare',
    tagline: 'Connecting unused medicines with people who need them.',
    description:
      'A charity platform where individuals can donate unused, unexpired medicines to those who cannot afford them. Built to reduce medical waste and improve healthcare access in Bangladesh.',
    category: 'web',
    status: 'live',
    featured: true,
    year: 2024,
    technologies: ['React', 'Node.js', 'Express', 'MongoDB', 'Cloudinary', 'Vercel'],
    image: medishare,
    githubUrl: 'https://github.com/saiefadnan/MediShare',
    liveUrl: 'https://medi-share-frontend.vercel.app/',
    role: 'Full-stack developer — designed and built both frontend and backend.',
    problem:
      'Many households discard unused medicines while others cannot afford basic medication. There was no easy way to connect donors with recipients.',
    solution:
      'A web platform allowing users to list available medicines, browse needs, and coordinate donation pickups — with image upload via Cloudinary and a REST API backend.',
    architecture:
      'React SPA frontend deployed on Vercel, Node.js/Express REST API backend with MongoDB Atlas for data storage. Image uploads handled through Cloudinary to avoid storing binaries in the database.',
    challenges: [
      'Ensuring medicine listing data integrity (expiry dates, dosage, quantity)',
      'Handling image uploads efficiently without blocking the API response',
      'Building a usable UI for users who may be less tech-savvy',
    ],
    decisions: [
      'Chose MongoDB for flexible schema during early iteration — medicine types vary significantly',
      'Used Cloudinary instead of AWS S3 for simpler setup with a free tier appropriate for the project scale',
      'Separated frontend and backend deployments for independent scaling',
    ],
    results:
      'Fully functional production deployment with medicine listing, browsing, and contact functionality.',
  },
  {
    id: 2,
    slug: 'pdf-explainer-ai',
    title: 'PDF Explainer AI',
    tagline: 'Ask questions about any PDF document using AI.',
    description:
      'A web application that lets users upload PDF documents and ask natural language questions about the content. Built with Streamlit and powered by LLM-based document QA.',
    category: 'ai',
    status: 'open-source',
    featured: true,
    year: 2024,
    technologies: ['Python', 'Streamlit', 'LangChain', 'OpenAI API', 'PyPDF2'],
    image: pdfExp,
    githubUrl: 'https://github.com/saiefadnan/PDF-Explainer-AI',
    liveUrl: null,
    role: 'Solo developer — designed the document processing pipeline and UI.',
    problem:
      'Reading through lengthy PDF documents to find specific information is time-consuming. Researchers, students, and professionals need faster ways to extract insights from documents.',
    solution:
      'An AI-powered web app that processes uploaded PDFs, splits them into chunks, embeds them using vector representations, and answers user questions by retrieving the most relevant document segments.',
    architecture:
      'Streamlit web UI for rapid prototyping. LangChain orchestrates the document loading, text splitting, embedding, and retrieval-augmented generation (RAG) pipeline. OpenAI API provides the language model.',
    challenges: [
      'Handling large PDFs efficiently without exceeding API token limits',
      'Chunking strategy — balancing chunk size vs. context preservation',
      'Managing API costs for document embedding',
    ],
    decisions: [
      'Used Streamlit for rapid prototyping instead of a full React/Node stack — appropriate for an AI tool demo',
      'Implemented RAG instead of naive full-document injection to handle PDFs of any size',
      'Used LangChain for its well-tested document loaders and chain abstractions',
    ],
    results: 'Working document QA system capable of answering specific questions from multi-page PDFs.',
  },
  {
    id: 3,
    slug: 'neighborly',
    title: 'Neighborly',
    tagline: 'An Android platform for neighbors to connect and share resources.',
    description:
      'A community-focused Android application enabling neighbors to share resources, post local notices, and coordinate neighborhood activities. Designed for community building at the hyperlocal level.',
    category: 'mobile',
    status: 'open-source',
    featured: true,
    year: 2023,
    technologies: ['Android', 'Java', 'Firebase', 'Firebase Auth', 'Firestore', 'Firebase Storage'],
    image: neighborly,
    githubUrl: 'https://github.com/saiefadnan/Neighborly',
    liveUrl: null,
    role: 'Android developer — architected the app structure and implemented all core features.',
    problem:
      'Urban communities often lack a simple way to communicate and share resources with nearby neighbors — group chats are not discoverable and social media lacks the hyperlocal focus.',
    solution:
      'An Android app with location-based community features: resource sharing listings, community notices board, and neighbor-to-neighbor messaging — all backed by Firebase.',
    architecture:
      'Native Android (Java) with Firebase as the entire backend. Firebase Auth for authentication, Firestore for real-time data sync, and Firebase Storage for image uploads. MVVM architecture pattern.',
    challenges: [
      'Designing Firestore security rules that enforce neighborhood-scoped data access',
      'Building efficient real-time updates without excessive read charges',
      'UX design for users who may be unfamiliar with community apps',
    ],
    decisions: [
      'Chose Firebase over a custom backend for faster iteration and free hosting within quotas',
      'Used Firestore over Realtime Database for its more flexible querying',
      'MVVM pattern for testability and separation of concerns in Android',
    ],
    results: 'Functional Android application with real-time community board and resource sharing.',
  },
  {
    id: 4,
    slug: 'chitchat',
    title: 'Chit-chat',
    tagline: 'Real-time chat with file sharing and private rooms.',
    description:
      'A real-time chat application supporting text, file, image, and video sharing. Users can create private rooms to chat with specific people.',
    category: 'web',
    status: 'live',
    featured: false,
    year: 2024,
    technologies: ['React', 'Node.js', 'Socket.io', 'Express', 'MongoDB'],
    image: chitchat,
    githubUrl: 'https://github.com/saiefadnan/realTimeChat',
    liveUrl: 'https://realtimechat-7aqr.onrender.com/',
    role: 'Full-stack developer — built both the React frontend and the Socket.io backend.',
    problem: 'Building a real-time communication system that handles multiple media types and room-scoped messaging.',
    solution: 'A WebSocket-based chat application using Socket.io for bidirectional real-time communication, with room management and multi-media file sharing.',
    architecture:
      'React frontend with socket.io-client. Node.js/Express backend with socket.io server. MongoDB for message persistence. Room-based event namespacing.',
    challenges: ['Handling concurrent WebSocket connections efficiently', 'File transfer over WebSockets for binary payloads', 'Room state management across reconnections'],
    decisions: ['Socket.io over raw WebSockets for built-in reconnection and room abstractions', 'MongoDB for flexible message document storage'],
    results: 'Live real-time chat application with room support and file sharing.',
  },
  {
    id: 5,
    slug: 'vehicle-expresso',
    title: 'Vehicle Expresso',
    tagline: 'A vehicle services platform — parking, short-term and long-term care.',
    description:
      'A web-based platform providing vehicle management services including parking slot booking, short-term storage, and long-term vehicle care coordination.',
    category: 'web',
    status: 'archived',
    featured: false,
    year: 2023,
    technologies: ['React', 'Node.js', 'Express', 'MongoDB'],
    image: vehicleExp,
    githubUrl: 'https://github.com/saiefadnan/vehicleExpresso',
    liveUrl: null,
    role: 'Full-stack developer.',
    problem: 'Vehicle owners in urban areas lack a centralized way to manage parking and vehicle care services.',
    solution: 'A booking platform connecting vehicle owners with parking and care service providers.',
    architecture: 'React frontend, Express REST API backend with MongoDB.',
    challenges: ['Slot availability management with concurrent bookings', 'Building a clean booking flow UX'],
    decisions: ['MongoDB for flexible slot/booking schema during development'],
    results: 'Feature-complete booking platform with vehicle registration and service management.',
  },
  {
    id: 6,
    slug: 'ble-advertiser',
    title: 'BLE Advertiser',
    tagline: 'Android app for Bluetooth Low Energy advertising — built for delivery bot communication.',
    description:
      'An Android application that implements BLE (Bluetooth Low Energy) advertising, designed to communicate with an autonomous delivery bot. The app broadcasts BLE signals that the delivery bot can detect and respond to.',
    category: 'embedded',
    status: 'open-source',
    featured: false,
    year: 2024,
    technologies: ['Android', 'Java', 'Bluetooth LE API', 'Android BLE Stack'],
    image: bleAdvertiser,
    githubUrl: 'https://github.com/saiefadnan/BLE-Advertiser',
    liveUrl: null,
    role: 'Android developer — implemented BLE advertising stack and communication protocol.',
    problem: 'A delivery bot needed a reliable short-range communication method that works without WiFi infrastructure. BLE advertising provides low-power device-to-device signaling.',
    solution: 'An Android app that configures and broadcasts custom BLE advertisement packets using Android\'s Bluetooth LE Advertiser API.',
    architecture:
      'Native Android with the Android BLE Advertiser API. Custom advertisement data packet construction and broadcast management with proper lifecycle handling.',
    challenges: [
      'Android BLE advertising requires specific hardware capabilities — handled gracefully',
      'Managing BLE state across Activity lifecycle (pause/resume)',
      'Crafting advertisement payloads within BLE packet size constraints',
    ],
    decisions: [
      'Native Android over React Native — direct access to BLE hardware APIs required',
      'Java over Kotlin for compatibility with target Android API level',
    ],
    results: 'Functional BLE advertiser communicating successfully with the delivery bot hardware.',
  },
  {
    id: 7,
    slug: 'weather-tap',
    title: 'Weather Tap',
    tagline: 'City-based weather forecasts for the next 7 days, with saved records.',
    description:
      'A Flutter mobile application providing current weather and 7-day forecasts by city name search. Users can save cities for quick access to frequent locations.',
    category: 'mobile',
    status: 'open-source',
    featured: false,
    year: 2023,
    technologies: ['Flutter', 'Dart', 'OpenWeather API', 'SharedPreferences'],
    image: weathertap,
    githubUrl: 'https://github.com/saiefadnan/Weather-Tap',
    liveUrl: 'https://qrco.de/bg3VzI',
    role: 'Mobile developer — designed and built the Flutter application.',
    problem: 'Quickly accessing weather forecasts for multiple cities without switching between tabs or typing repeatedly.',
    solution: 'Flutter app with city search, 7-day forecast display, and saved city records using local storage.',
    architecture: 'Flutter with Dart. OpenWeather API for weather data. SharedPreferences for local city record persistence. BLoC-like state management.',
    challenges: ['Handling API rate limits gracefully', 'Consistent UI across Android and iOS from a single codebase'],
    decisions: ['Flutter for single codebase targeting both Android and iOS', 'SharedPreferences over SQLite for simple key-value city storage'],
    results: 'Cross-platform mobile app with search and persistent city favorites.',
  },
  {
    id: 8,
    slug: 'sword-fight',
    title: 'Sword Fight',
    tagline: 'A 3D third-person sword fighting game with AI enemy.',
    description:
      'A third-person 3D game featuring sword combat mechanics and an AI-controlled enemy with tracking and attack behavior. Built in Godot with custom animations, health system, and atmospheric audio.',
    category: 'game',
    status: 'live',
    featured: false,
    year: 2023,
    technologies: ['Godot', 'GDScript', 'Blender (assets)', '3D Game AI'],
    image: swordfight,
    githubUrl: 'https://github.com/saiefadnan/Sword-Fight',
    liveUrl: 'https://saiefadnan.itch.io/swordfight',
    role: 'Solo game developer — implemented game mechanics, AI behavior, and audio.',
    problem: 'Exploring game AI programming and 3D game development as a learning project.',
    solution: 'A playable Godot game with a NavMesh-based enemy AI that tracks and attacks the player, with health bar, combat mechanics, and ambient audio.',
    architecture: 'Godot engine with GDScript. Navigation mesh for enemy pathfinding. AnimationTree for state-based character animations. Separate scenes for player, enemy, and environment.',
    challenges: ['Enemy AI state machine (idle → chase → attack) with smooth transitions', 'First-person/third-person camera rig in 3D space', 'Sword hit detection using collision shapes'],
    decisions: ['Godot over Unity for lightweight open-source tooling', 'NavMesh over custom pathfinding for reliable obstacle avoidance'],
    results: 'Playable game demo available on itch.io with working AI combat.',
  },
];

export default projects;
