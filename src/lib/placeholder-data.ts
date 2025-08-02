import type { Course, User } from "./types";

export const user: User = {
  name: "Alex Doe",
  email: "alex.doe@university.edu",
  college: "Institute of Technology",
  year: "3rd Year",
  branch: "CSE",
  avatarUrl: "https://placehold.co/100x100",
};

export const courses: Course[] = [
  {
    id: "dbms-101",
    name: "Database Management",
    subjectCode: "CS301",
    year: "3rd Year",
    semester: "5th",
    content: {
      syllabus: `Unit 1: Introduction to DBMS...
Unit 2: Relational Model...
Unit 3: SQL...
Unit 4: Normalization...
Unit 5: Transactions...`,
      mid1: "Content for Mid-1 (Units 1 & 2)",
      mid2: "Content for Mid-2 (Units 3 & 4)",
      semester: "Content for the whole semester",
      practicals: "List of practicals for DBMS",
      assignments: "Assignment 1: ER Diagrams...",
    },
    uploadedFiles: [],
  },
  {
    id: "os-202",
    name: "Operating Systems",
    subjectCode: "CS302",
    year: "3rd Year",
    semester: "5th",
    content: {
      syllabus: `Unit 1: Introduction to OS...
Unit 2: Process Management...
Unit 3: Memory Management...
Unit 4: File Systems...
Unit 5: Security...`,
      mid1: "",
      mid2: "",
      semester: "",
      practicals: "",
      assignments: "",
    },
    uploadedFiles: [],
  },
  {
    id: "dsa-201",
    name: "Data Structures",
    subjectCode: "CS201",
    year: "2nd Year",
    semester: "3rd",
    content: {
      syllabus: `Unit 1: Arrays and Linked Lists...
Unit 2: Stacks and Queues...
Unit 3: Trees...
Unit 4: Graphs...
Unit 5: Hashing...`,
      mid1: "",
      mid2: "",
      semester: "",
      practicals: "",
      assignments: "",
    },
    uploadedFiles: [],
  },
];
