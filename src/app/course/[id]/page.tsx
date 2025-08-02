
"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  FileText,
  Upload,
  GraduationCap,
  Sparkles,
  Lightbulb,
  BrainCircuit,
  BotMessageSquare,
  User,
  Book,
  Home,
  Moon,
  Sun,
  PlusCircle,
  Trash2,
  Edit,
  Save,
  X,
  CalendarDays,
  File,
  Eye,
  Download,
  Loader2,
  ClipboardCheck,
  Archive,
} from "lucide-react";
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';


import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { user } from "@/lib/placeholder-data";
import type { Course, ContentCategory, UploadedFile } from "@/lib/types";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { generateTeacherModeExplanation } from "@/ai/flows/generate-explanation";
import { generateExamAnswer } from "@/ai/flows/generate-exam-answer";
import { generateImportantQuestions } from "@/ai/flows/generate-important-questions";
import { generateVisualization } from "@/ai/flows/generate-visualization";
import { answerStudentQuestions } from "@/ai/flows/answer-questions";
import { generateStudyPlan } from "@/ai/flows/generate-study-plan";
import { generateSummary } from "@/ai/flows/generate-summary";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { UserNav } from "@/components/user-nav";
import { Logo } from "@/components/logo";
import { useTheme } from "next-themes";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useCourses } from "@/hooks/use-courses";


type AiResult = {
  type: "explanation" | "answer" | "questions" | "studyPlan" | "summary" | "error";
  content: string;
  diagramPrompt?: string;
  imageUrl?: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ViewMode = "content" | "teacher" | "exam" | "questions" | "studyPlan" | "files" | "savedFiles";

export default function CoursePage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { setTheme, theme } = useTheme();

  const { courses, setCourses, isLoading } = useCourses();
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [selectedContentCategory, setSelectedContentCategory] =
    useState<ContentCategory>("syllabus");
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatting, setIsChatting] = useState(false);
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [editedCourseName, setEditedCourseName] = useState("");
  const [editedCourseCode, setEditedCourseCode] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("content");
  
  // File states
  const [isViewingFile, setIsViewingFile] = useState<UploadedFile | null>(null);
  const [isDeletingFile, setIsDeletingFile] = useState<UploadedFile | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<ContentCategory | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);


  // State for Teacher/Exam mode
  const [concept, setConcept] = useState("");
  const [marks, setMarks] = useState<"8" | "16">("8");
  
  // State for Study Plan mode
  const [planSubjects, setPlanSubjects] = useState("");
  const [planHours, setPlanHours] = useState("3");
  const [planDays, setPlanDays] = useState("7");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentFileInputRef = useRef<HTMLInputElement>(null);


  const courseId = typeof params.id === "string" ? params.id : "";

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === courseId),
    [courses, courseId]
  );
  
  const savedFilesByCategory = useMemo(() => {
    if (!selectedCourse) return {};
    return (selectedCourse.uploadedFiles || []).reduce((acc, file) => {
        const category = file.category || 'general';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(file);
        return acc;
    }, {} as Record<ContentCategory | 'general', UploadedFile[]>);
  }, [selectedCourse]);


  useEffect(() => {
    // This is the correct way to set up the PDF.js worker in a Next.js app.
    // It points to the worker file that is copied to the public directory.
    const pdfjsVersion = '3.11.174'; // Hardcoded version from package.json
    GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsVersion}/build/pdf.worker.min.mjs`;
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      setEditedCourseName(selectedCourse.name);
      setEditedCourseCode(selectedCourse.subjectCode || "");
    }
  }, [selectedCourse]);

  const handleContentChange = (
    category: ContentCategory,
    value: string
  ) => {
    if (!selectedCourse) return;
    const newCourses = courses.map((course) =>
      course.id === courseId
        ? {
            ...course,
            content: { ...course.content, [category]: value },
          }
        : course
    );
    setCourses(newCourses);
  };

  const handleAnalyzeContent = async (category: ContentCategory) => {
    const contentToAnalyze = selectedCourse?.content[category];
    if (!contentToAnalyze) {
      toast({
        variant: "destructive",
        title: "Nothing to analyze",
        description: "Please add some content to the textarea first.",
      });
      return;
    }
    
    setIsAnalyzing(category);
    setAnalysisResult(null);
    try {
      const result = await generateSummary({ textToSummarize: contentToAnalyze });
      setAnalysisResult(result.summary);
    } catch(error) {
      console.error("Analysis Error: ", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Could not generate a summary. Please try again.",
      });
    } finally {
      setIsAnalyzing(null);
    }
  };
  
  const handleSaveCourseDetails = () => {
    if (!selectedCourse) return;
    const newCourses = courses.map((course) =>
      course.id === courseId
        ? {
            ...course,
            name: editedCourseName,
            subjectCode: editedCourseCode,
          }
        : course
    );
    setCourses(newCourses);
    setIsEditingDetails(false);
    toast({
        title: "Course Updated",
        description: "The course details have been saved.",
    })
  };

  const handleDeleteCourse = () => {
    const newCourses = courses.filter((course) => course.id !== courseId);
    setCourses(newCourses);
    toast({
        title: "Course Deleted",
        description: `"${selectedCourse?.name}" has been removed.`,
        variant: "destructive"
    })
    router.push("/");
  };


  const getContextForAI = () => {
    if (!selectedCourse) return "";
    let context = "";
    context += `Syllabus: ${selectedCourse.content.syllabus}\n`;
    context += `Assignments: ${selectedCourse.content.assignments}\n`;
    context += `Practicals: ${selectedCourse.content.practicals}\n`;
    context += `Mid-Term 1 Notes: ${selectedCourse.content.mid1}\n`;
    context += `Mid-Term 2 Notes: ${selectedCourse.content.mid2}\n`;
    context += `Semester Notes: ${selectedCourse.content.semester}\n`;

    // Also include text from uploaded files
    selectedCourse.uploadedFiles?.forEach(file => {
        if(file.textContent) {
            context += `\n--- Uploaded File: ${file.name} (${file.category}) ---\n${file.textContent}\n`;
        }
    });

    return context;
  };

  const handleTeacherMode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!concept) return;

    setIsGenerating(true);
    setAiResult(null);
    try {
      const result = await generateTeacherModeExplanation({
        concept,
        syllabus: selectedCourse?.content.syllabus,
        uploadedContent: getContextForAI(),
      });
      setAiResult({
        type: "explanation",
        content: result.explanation,
        diagramPrompt: result.diagramPrompt,
      });
    } catch (error) {
      console.error(error);
      setAiResult({
        type: "error",
        content: "Failed to generate explanation.",
      });
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not generate the explanation. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExamMode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!concept || !marks) return;

    setIsGenerating(true);
    setAiResult(null);
    try {
      const result = await generateExamAnswer({
        concept,
        marks,
        syllabus: selectedCourse?.content.syllabus,
        uploadedContent: getContextForAI(),
      });
      setAiResult({ type: "answer", content: result.answer });
    } catch (error) {
      console.error(error);
      setAiResult({ type: "error", content: "Failed to generate answer." });
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not generate the exam answer. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImportantQuestions = async () => {
    if (!selectedCourse) return;
    setIsGenerating(true);
    setAiResult(null);
    setViewMode("questions");
    try {
      const { syllabus, assignments } = selectedCourse.content;
      const result = await generateImportantQuestions({
        syllabus,
        assignments,
        pastPapers: "", // Placeholder for now
      });
      setAiResult({ type: "questions", content: result.importantQuestions });
    } catch (error) {
      console.error(error);
      setAiResult({
        type: "error",
        content: "Failed to generate questions.",
      });
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not generate important questions. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStudyPlan = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const subjects = planSubjects.split(',').map(s => s.trim()).filter(s => s);
    if(subjects.length === 0 || !planHours || !planDays) {
        toast({
            variant: "destructive",
            title: "Invalid Input",
            description: "Please provide subjects, hours per day, and plan duration.",
        });
        return;
    }

    setIsGenerating(true);
    setAiResult(null);
    try {
        const result = await generateStudyPlan({
            subjects,
            hoursPerDay: parseInt(planHours),
            planDurationDays: parseInt(planDays)
        });
        setAiResult({ type: "studyPlan", content: result.studyPlan });
    } catch (error) {
        console.error(error);
        setAiResult({ type: "error", content: "Failed to generate study plan." });
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not generate the study plan. Please try again.",
        });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateVisualization = async (prompt?: string) => {
    if (!prompt) return;
    setIsVisualizing(true);
    try {
      const result = await generateVisualization({ concept: prompt });
      setAiResult((prev) =>
        prev
          ? { ...prev, imageUrl: result.imageUrl }
          : { type: "explanation", content: "", imageUrl: result.imageUrl }
      );
    } catch (error)
 {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Visualization Error",
        description: "Could not generate visualization.",
      });
    } finally {
      setIsVisualizing(false);
    }
  };

  const handleChatSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMessages: ChatMessage[] = [
      ...chatMessages,
      { role: "user", content: chatInput },
    ];
    setChatMessages(newMessages);
    setChatInput("");
    setIsChatting(true);

    try {
      const result = await answerStudentQuestions({
        question: chatInput,
        context: getContextForAI(),
      });
      setChatMessages([
        ...newMessages,
        { role: "assistant", content: result.answer },
      ]);
    } catch (error) {
      console.error(error);
      setChatMessages([
        ...newMessages,
        {
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
        },
      ]);
      toast({
        variant: "destructive",
        title: "Chatbot Error",
        description: "Could not get a response.",
      });
    } finally {
      setIsChatting(false);
    }
  };
  
  const handleContentFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, category: ContentCategory) => {
    const file = event.target.files?.[0];
    if (!file || !selectedCourse) return;

    try {
        const arrayBuffer = await file.arrayBuffer();
        let textContent = '';
        if (file.type === 'application/pdf') {
            const loadingTask = getDocument(new Uint8Array(arrayBuffer));
            const pdf = await loadingTask.promise;
            let fullText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const text = await page.getTextContent();
                fullText += text.items.map(item => ('str' in item ? item.str : '')).join(' ');
            }
            textContent = fullText;
        } else {
            textContent = new TextDecoder().decode(arrayBuffer);
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const url = e.target?.result as string;

            const newFile: UploadedFile = {
              name: file.name,
              type: file.type,
              url: url,
              textContent,
              category: category,
            };

            const newCourses = courses.map((course) =>
              course.id === courseId
                ? { ...course, uploadedFiles: [...(course.uploadedFiles || []), newFile] }
                : course
            );
            setCourses(newCourses);

            toast({
                title: "File Uploaded & Saved",
                description: `${file.name} has been added to this course under "${category}".`
            });
        };
        reader.readAsDataURL(file);

    } catch (error) {
        console.error("Error parsing file:", error);
        toast({
            title: "File Read Error",
            description: "Could not read the content from the uploaded file.",
            variant: "destructive"
        });
    }

    if (event.target) event.target.value = '';
  };
  
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedCourse) return;
  
    try {
      let textContent = '';
      const arrayBuffer = await file.arrayBuffer();
      if (file.type === 'application/pdf') {
        const loadingTask = getDocument(new Uint8Array(arrayBuffer));
        const pdf = await loadingTask.promise;
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const text = await page.getTextContent();
          textContent += text.items.map((item) => ('str' in item ? item.str : '')).join(' ');
        }
      } else if (file.type.startsWith('text/')) {
        textContent = new TextDecoder().decode(arrayBuffer);
      }
  
      const reader = new FileReader();
      reader.onload = (e) => {
        const url = e.target?.result as string;
  
        const newFile: UploadedFile = {
          name: file.name,
          type: file.type,
          url: url,
          textContent,
          category: 'general'
        };
  
        const newCourses = courses.map((course) =>
          course.id === courseId
            ? { ...course, uploadedFiles: [...(course.uploadedFiles || []), newFile] }
            : course
        );
        setCourses(newCourses);
  
        toast({
          title: "File Uploaded",
          description: `${file.name} has been added to this course.`,
        });
      };
      reader.readAsDataURL(file);
  
    } catch (error) {
      console.error("Error processing file:", error);
      toast({
        title: "File Read Error",
        description: "Could not read the content from the uploaded file.",
        variant: "destructive",
      });
    }
  
    if (event.target) event.target.value = '';
  };
  
  
    const handleDeleteFile = (fileToDelete: UploadedFile) => {
    if (!selectedCourse) return;

    const newCourses = courses.map((course) =>
      course.id === courseId
        ? {
            ...course,
            uploadedFiles: (course.uploadedFiles || []).filter(
              (file) => file.url !== fileToDelete.url
            ),
          }
        : course
    );
    setCourses(newCourses);
    setIsDeletingFile(null);
    toast({
      title: "File Deleted",
      description: `${fileToDelete.name} has been removed.`,
      variant: "destructive",
    });
  };


  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };
  
  const triggerContentFileUpload = () => {
    contentFileInputRef.current?.click();
  }


  const handleViewModeChange = (mode: ViewMode) => {
    setAiResult(null);
    setConcept("");
    setViewMode(mode);
    if (mode === "questions") {
        handleImportantQuestions();
    }
  }
  
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <BrainCircuit className="h-12 w-12 animate-pulse text-primary" />
          <p className="text-muted-foreground">Loading your course...</p>
        </div>
      </div>
    )
  }

  if (!selectedCourse) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Course not found</h1>
          <p className="text-muted-foreground">
            This course does not exist or has been removed.
          </p>
          <Button onClick={() => router.push("/")} className="mt-4">
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const content = selectedCourse.content[selectedContentCategory];

  const renderContent = () => {
    if (viewMode === 'content') {
      return (
        <Card className="flex-1">
          <CardHeader>
             <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    <span>
                      {selectedContentCategory.charAt(0).toUpperCase() +
                        selectedContentCategory.slice(1)}
                    </span>
                  </CardTitle>
                  <CardDescription>
                    Upload or paste your course content here. The AI will use
                    this material to teach you.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <Input 
                        type="file" 
                        ref={contentFileInputRef} 
                        onChange={(e) => handleContentFileUpload(e, selectedContentCategory)} 
                        className="hidden"
                        accept=".pdf,.txt,.md"
                    />
                    <Button variant="outline" onClick={triggerContentFileUpload}>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload File
                    </Button>
                    <Button 
                        onClick={() => handleAnalyzeContent(selectedContentCategory)} 
                        disabled={isAnalyzing === selectedContentCategory || !content}
                    >
                        {isAnalyzing === selectedContentCategory ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Analyze
                    </Button>
                </div>
            </div>
          </CardHeader>
          <CardContent>
            {analysisResult && (
                <Card className="mb-4 bg-muted/50">
                    <CardHeader>
                        <CardTitle className="text-lg">Analysis Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <MarkdownRenderer content={analysisResult} />
                    </CardContent>
                </Card>
            )}
            <Textarea
              placeholder={`Upload a file or paste your ${selectedContentCategory} here...`}
              className="min-h-[60vh] font-code text-sm"
              value={content}
              onChange={(e) =>
                handleContentChange(
                  selectedContentCategory,
                  e.target.value
                )
              }
            />
          </CardContent>
        </Card>
      );
    }
    
    if (viewMode === 'files') {
        return (
          <Card className="flex-1">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <File className="h-5 w-5" />
                    My Files
                  </CardTitle>
                  <CardDescription>
                    All your uploaded documents for this course (general files).
                  </CardDescription>
                </div>
                <div>
                  <Input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf,.txt,.md,.docx" />
                  <Button onClick={triggerFileUpload}>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload File
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {savedFilesByCategory['general'] && savedFilesByCategory['general'].length > 0 ? (
                <div className="space-y-2">
                  {savedFilesByCategory['general'].map((file, index) => (
                    <div key={index} className="flex items-center justify-between rounded-md border p-3 hover:bg-muted/50">
                      <div className="flex items-center gap-3">
                        <FileText className="h-6 w-6 text-primary" />
                        <span className="font-medium">{file.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                         <a href={file.url} download={file.name}>
                          <Button variant="ghost" size="icon" title="Download">
                            <Download className="h-5 w-5 text-muted-foreground" />
                          </Button>
                        </a>
                        <Button variant="ghost" size="icon" title="View File" onClick={() => setIsViewingFile(file)}>
                          <Eye className="h-5 w-5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Delete File" onClick={() => setIsDeletingFile(file)}>
                          <Trash2 className="h-5 w-5 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                  <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No files uploaded yet</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Click "Upload File" to add your first document.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        );
    }
    
    if (viewMode === 'savedFiles') {
        return (
          <Card className="flex-1">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Archive className="h-5 w-5" />
                    Saved Files
                </CardTitle>
                <CardDescription>
                    All files you have uploaded, organized by category.
                </CardDescription>
            </CardHeader>
            <CardContent>
              {Object.keys(savedFilesByCategory).length > 0 ? (
                <div className="space-y-6">
                  {Object.entries(savedFilesByCategory).map(([category, files]) => (
                    (files && files.length > 0) && (
                        <div key={category}>
                            <h3 className="text-lg font-semibold mb-2 capitalize border-b pb-2">{category} Files</h3>
                            <div className="space-y-2">
                               {files.map((file, index) => (
                                    <div key={index} className="flex items-center justify-between rounded-md border p-3 hover:bg-muted/50">
                                      <div className="flex items-center gap-3">
                                        <FileText className="h-6 w-6 text-primary" />
                                        <span className="font-medium">{file.name}</span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                         <a href={file.url} download={file.name}>
                                          <Button variant="ghost" size="icon" title="Download">
                                            <Download className="h-5 w-5 text-muted-foreground" />
                                          </Button>
                                        </a>
                                        <Button variant="ghost" size="icon" title="View File" onClick={() => setIsViewingFile(file)}>
                                          <Eye className="h-5 w-5 text-muted-foreground" />
                                        </Button>
                                        <Button variant="ghost" size="icon" title="Delete File" onClick={() => setIsDeletingFile(file)}>
                                          <Trash2 className="h-5 w-5 text-destructive" />
                                        </Button>
                                      </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                  <Archive className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No saved files yet</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Upload files in the 'Edit Content' sections to see them here.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        );
    }

    if (viewMode === 'teacher' || viewMode === 'exam' || viewMode === 'questions' || viewMode === 'studyPlan') {
      let formToSubmit;
      switch (viewMode) {
        case 'teacher': formToSubmit = handleTeacherMode; break;
        case 'exam': formToSubmit = handleExamMode; break;
        case 'studyPlan': formToSubmit = handleStudyPlan; break;
        default: formToSubmit = (e: React.FormEvent<HTMLFormElement>) => e.preventDefault();
      }
      return (
        <div className="flex-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="capitalize">{viewMode === "studyPlan" ? "Study Plan Generator" : `${viewMode} Mode`}</CardTitle>
              <CardDescription>
                {
                  {
                    teacher: "Get a detailed explanation of any concept, just like a professor would teach.",
                    exam: "Generate exam-ready answers, structured for easy memorization.",
                    questions: "Here are some potential questions based on your course materials.",
                    studyPlan: "Generate a personalized study plan based on your subjects and schedule."
                  }[viewMode]
                }
              </CardDescription>
            </CardHeader>
            {viewMode !== 'questions' && (
              <CardContent>
                <form onSubmit={formToSubmit} className="space-y-4">
                   { (viewMode === 'teacher' || viewMode === 'exam') && (
                     <div className="space-y-2">
                        <Label htmlFor="concept">Concept</Label>
                        <Input
                          id="concept"
                          name="concept"
                          placeholder="e.g., 'Normalization in DBMS'"
                          disabled={isGenerating}
                          value={concept}
                          onChange={(e) => setConcept(e.target.value)}
                        />
                      </div>
                   )}

                    {viewMode === 'exam' && (
                       <div className="space-y-2">
                        <Label>Marks</Label>
                        <RadioGroup
                          value={marks}
                          onValueChange={(value: "8" | "16") => setMarks(value)}
                          className="flex gap-4"
                          name="marks"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="8" id="r1" disabled={isGenerating} />
                            <Label htmlFor="r1">8 Marks</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="16" id="r2" disabled={isGenerating} />
                            <Label htmlFor="r2">16 Marks</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    )}
                    
                    { viewMode === 'studyPlan' && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="plan-subjects">Subjects (comma-separated)</Label>
                                <Input
                                id="plan-subjects"
                                value={planSubjects}
                                onChange={(e) => setPlanSubjects(e.target.value)}
                                placeholder="e.g., DBMS, Operating Systems, Computer Networks"
                                disabled={isGenerating}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="plan-hours">Hours per Day</Label>
                                    <Input
                                        id="plan-hours"
                                        type="number"
                                        value={planHours}
                                        onChange={(e) => setPlanHours(e.target.value)}
                                        placeholder="e.g., 3"
                                        disabled={isGenerating}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="plan-days">Plan Duration (Days)</Label>
                                    <Input
                                        id="plan-days"
                                        type="number"
                                        value={planDays}
                                        onChange={(e) => setPlanDays(e.target.value)}
                                        placeholder="e.g., 7"
                                        disabled={isGenerating}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    <Button type="submit" disabled={isGenerating}>
                        {isGenerating ? "Generating..." : "Generate"}
                    </Button>
                </form>
              </CardContent>
            )}
          </Card>
           {isGenerating && (
            <Card>
              <CardHeader>
                <CardTitle>Generating...</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          )}
          {aiResult && !isGenerating && (
            <Card className="max-h-[60vh] overflow-y-auto">
              <CardHeader>
                <CardTitle className="capitalize">
                  {aiResult.type === 'studyPlan' ? 'Your Study Plan' : aiResult.type === 'summary' ? 'Summary' : `${aiResult.type} Result`}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {aiResult.diagramPrompt && (
                  <div className="mb-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handleGenerateVisualization(aiResult.diagramPrompt)
                      }
                      disabled={isVisualizing}
                    >
                      <BrainCircuit className="mr-2 h-4 w-4" />
                      {isVisualizing
                        ? "Generating Visualization..."
                        : "Generate Visualization"}
                    </Button>
                  </div>
                )}
                 {isVisualizing && (
                    <div className="flex items-center justify-center p-8">
                       <div className="flex flex-col items-center gap-2">
                        <BrainCircuit className="h-8 w-8 animate-pulse text-primary" />
                        <p className="text-muted-foreground text-sm">Generating image...</p>
                      </div>
                    </div>
                  )}
                {aiResult.imageUrl && (
                  <div className="my-4 rounded-lg border overflow-hidden">
                    <Image
                      src={aiResult.imageUrl}
                      alt="Generated visualization"
                      width={512}
                      height={512}
                      className="w-full h-auto"
                    />
                  </div>
                )}
                <MarkdownRenderer content={aiResult.content} />
              </CardContent>
            </Card>
          )}
        </div>
      )
    }
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full flex-col bg-muted/40">
        <Sidebar collapsible="icon" side="left">
          <SidebarHeader>
            <Logo />
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => router.push('/')} tooltip="Dashboard">
                  <Home />
                  <span>Dashboard</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => setIsAddCourseOpen(true)} tooltip="New Course">
                  <PlusCircle />
                  <span>New Course</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            
            <SidebarSeparator/>

            <div className="mt-4 mb-2 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
               Content
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => setViewMode('content')} isActive={viewMode === 'content'}>
                  <Book />
                  <span>Edit Content</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton onClick={() => handleViewModeChange('files')} isActive={viewMode === 'files'}>
                  <File />
                  <span>My Files</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>

             {viewMode === 'content' && (
                <SidebarMenu>
                  {(Object.keys(selectedCourse.content) as ContentCategory[]).map(
                    (cat) => (
                      <SidebarMenuItem key={cat}>
                        <SidebarMenuButton
                          onClick={() => setSelectedContentCategory(cat)}
                          isActive={selectedContentCategory === cat}
                          tooltip={cat.charAt(0).toUpperCase() + cat.slice(1)}
                          className="ml-4 h-8"
                        >
                          <FileText/>
                          <span>{cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  )}
                </SidebarMenu>
            )}
            
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => handleViewModeChange('savedFiles')} isActive={viewMode === 'savedFiles'}>
                    <Archive />
                    <span>Saved Files</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>

            <SidebarSeparator/>

             <div className="mt-4 mb-2 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
               AI Modes
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => handleViewModeChange('teacher')} isActive={viewMode === 'teacher'}>
                  <GraduationCap />
                  <span>Teacher Mode</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => handleViewModeChange('exam')} isActive={viewMode === 'exam'}>
                  <Sparkles />
                  <span>Exam Mode</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => handleViewModeChange('questions')} isActive={viewMode === 'questions'}>
                  <Lightbulb />
                  <span>Important Qs</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton onClick={() => handleViewModeChange('studyPlan')} isActive={viewMode === 'studyPlan'}>
                  <CalendarDays />
                  <span>Study Plan</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
             <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
              </Button>
              <UserNav user={user} />
            </div>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset>
           <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
            <SidebarTrigger className="sm:hidden" />
             <div className="flex-1">
              {!isEditingDetails ? (
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-semibold">
                    {selectedCourse.name}
                  </h1>
                   <span className="text-sm text-muted-foreground">({selectedCourse.subjectCode})</span>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsEditingDetails(true)}>
                    <Edit />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Input 
                    value={editedCourseName} 
                    onChange={(e) => setEditedCourseName(e.target.value)}
                    className="h-9 text-xl font-semibold"
                  />
                  <Input 
                    value={editedCourseCode}
                    onChange={(e) => setEditedCourseCode(e.target.value)}
                    className="h-9 w-32"
                    placeholder="Code"
                  />
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-green-600" onClick={handleSaveCourseDetails}>
                    <Save />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsEditingDetails(false)}>
                    <X />
                  </Button>
                </div>
              )}
            </div>
             <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Course
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the course
                    and all of its content.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteCourse}>Continue</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </header>
          <main className="flex flex-1 flex-col gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:flex-row">
            {renderContent()}
          </main>
        </SidebarInset>
        
        {/* File Viewer Dialog */}
        <Dialog open={!!isViewingFile} onOpenChange={(open) => !open && setIsViewingFile(null)}>
            <DialogContent className="max-w-4xl h-[90vh]">
                <DialogHeader>
                    <DialogTitle>{isViewingFile?.name}</DialogTitle>
                </DialogHeader>
                <div className="h-full w-full">
                    {isViewingFile?.url && (
                        <iframe src={isViewingFile.url} className="h-full w-full border rounded-md" title={isViewingFile.name} />
                    )}
                </div>
            </DialogContent>
        </Dialog>
        
        {/* Delete File Dialog */}
        <AlertDialog open={!!isDeletingFile} onOpenChange={(open) => !open && setIsDeletingFile(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete File</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to delete "{isDeletingFile?.name}"? This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setIsDeletingFile(null)}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => isDeletingFile && handleDeleteFile(isDeletingFile)}>Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

        <Popover open={isChatbotOpen} onOpenChange={setIsChatbotOpen}>
          <PopoverTrigger asChild>
            <Button
              className="fixed bottom-4 right-4 z-50 h-16 w-16 rounded-full shadow-lg"
              size="icon"
            >
              <BotMessageSquare className="h-8 w-8" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-80 h-[500px] flex flex-col mr-4"
            side="top"
            align="end"
          >
            <div className="flex-shrink-0 p-4 border-b">
              <h4 className="font-medium text-center">AI Assistant</h4>
              <p className="text-sm text-muted-foreground text-center">
                Ask me anything about {selectedCourse.name}!
              </p>
            </div>
            <ScrollArea className="flex-grow h-0 p-4">
              <div className="space-y-4">
                {chatMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex items-end gap-2 ${
                      msg.role === "user" ? "justify-end" : ""
                    }`}
                  >
                    {msg.role === "assistant" && (
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src="https://placehold.co/40x40"
                          data-ai-hint="robot face"
                        />
                      </Avatar>
                    )}
                    <div
                      className={`rounded-lg px-3 py-2 max-w-[80%] text-sm ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      <MarkdownRenderer content={msg.content} />
                    </div>
                    {msg.role === "user" && <UserNav user={user} isChatAvatar />}
                  </div>
                ))}
                {isChatting && (
                  <div className="flex items-end gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src="https://placehold.co/40x40"
                        data-ai-hint="robot face"
                      />
                    </Avatar>
                    <div className="rounded-lg px-3 py-2 bg-muted flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse" />
                      <div className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse delay-200" />
                      <div className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse delay-400" />
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            <div className="flex-shrink-0 p-4 border-t">
              <form onSubmit={handleChatSubmit} className="flex gap-2">
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask a question..."
                  disabled={isChatting}
                />
                <Button type="submit" size="icon" disabled={isChatting}>
                  <Sparkles className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </SidebarProvider>
  );
}
