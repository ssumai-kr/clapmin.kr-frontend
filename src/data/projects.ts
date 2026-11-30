export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  githubUrl?: string;
  liveUrl?: string;
  imageUrl?: string;
  imageContain?: boolean;
}

export const projects: Project[] = [
  {
    id: "1",
    title: "SSUPORT",
    description:
      "Integrated Special Scholarship Platform of Soongsil University",
    tags: [],
    liveUrl: "https://ssuport.ssu.ac.kr/",
    imageUrl: "/project1.svg",
    imageContain: true,
  },
  {
    id: "2",
    title: "Soongsil University Student Council",
    description: "Official Website",
    tags: [],
    liveUrl: "https://stu.ssu.ac.kr/",
    imageUrl: "/project2.webp",
  },
  {
    id: "4",
    title: "SaintBridge",
    description:
      "Open-source TypeScript SDK for Soongsil University's academic services (in progress)",
    tags: [],
    githubUrl: "https://github.com/ssumai-kr/ssu-SaintBridge",
    imageUrl: "/project5.svg",
    imageContain: true,
  },
  {
    id: "5",
    title: "Finance Simulator",
    description: "Turn-based personal-finance simulation — trading APIs",
    tags: [],
    imageUrl: "/project6.svg",
    imageContain: true,
  },
  {
    id: "6",
    title: "ssakssakfood",
    description:
      "Location-based food-rescue platform — K-PaaS Contest Chairman's Award",
    tags: [],
    githubUrl: "https://github.com/ssakssakFood/ssakssakfood-frontend",
    imageUrl: "/project4.png",
  },
  {
    id: "3",
    title: "grabPT",
    description:
      "A matching platform for personal training (PT) clients and professionals",
    tags: [],
    imageUrl: "/project3.png",
    imageContain: true,
  },
];
