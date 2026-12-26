import type { Project } from "@/payload/payload-types"

export type ProjectTag = NonNullable<Project["tags"]>[number]

/**
 * The tags a member can add to their project, in the order the tag menu lists them
 */
export const projectTags = [
  // Kinds of project
  "Web App",
  "Mobile App",
  "Desktop App",
  "Game",
  "AI/ML",
  "Data Science",
  "Developer Tools",
  "CLI",
  "Browser Extension",
  "Hardware",
  "Robotics",
  "AR/VR",
  "Cybersecurity",
  // Languages
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C",
  "C++",
  "C#",
  "Go",
  "Rust",
  "Swift",
  "Kotlin",
  "Dart",
  "Ruby",
  "PHP",
  "Scala",
  "R",
  "MATLAB",
  "Haskell",
  "Lua",
  "Bash",
  "SQL",
  "HTML/CSS",
  // Web
  "React",
  "Next.js",
  "Vue",
  "Svelte",
  "Angular",
  "Tailwind CSS",
  "Node.js",
  "Express",
  "Django",
  "Flask",
  "FastAPI",
  "Spring Boot",
  // Mobile
  "React Native",
  "Flutter",
  // AI and data
  "PyTorch",
  "TensorFlow",
  "LLMs",
  // Backend and infrastructure
  "PostgreSQL",
  "MongoDB",
  "Firebase",
  "Supabase",
  "Docker",
  "AWS",
  // Games and hardware
  "Unity",
  "Unreal Engine",
  "Arduino",
  "Raspberry Pi",
  // Design
  "Figma",
] as const satisfies readonly ProjectTag[]
