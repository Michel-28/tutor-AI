export interface User {
  name: string;
  email: string;
  college: string;
  year: string;
  branch: string;
  avatarUrl: string;
}

export type ContentCategory =
  | "syllabus"
  | "mid1"
  | "mid2"
  | "semester"
  | "practicals"
  | "assignments";
  
export interface UploadedFile {
  name: string;
  url: string; // data URI
  type: string;
  category: ContentCategory | 'general';
  textContent?: string;
}


export interface Course {
  id: string;
  name:string;
  subjectCode?: string;
  year: string;
  semester: string;
  content: Record<ContentCategory, string>;
  uploadedFiles: UploadedFile[];
}
