
"use client";

import React, { useState, useMemo, useEffect } from "react";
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
} from "lucide-react";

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
import type { Course, ContentCategory } from "@/lib/types";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { generateTeacherModeExplanation } from "@/ai/flows/generate-explanation";
import { generateExamAnswer } from "@/ai/flows/generate-exam-answer";
import { generateImportantQuestions } from "@/ai/flows/generate-important-questions";
import { generateVisualization } from "@/ai/flows/generate-visualization";
import { answerStudentQuestions } from "@/ai/flows/answer-questions";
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
} from "@/components/ui/sidebar";
import { useCourses } from "@/hooks/use-courses";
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

type AiResult = {
  type: "explanation" | "answer" | "questions" | "visualization" | "error";
  content: string;
  diagramPrompt?: string;
  imageUrl?: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function CoursePage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { setTheme, theme } = useTheme();

  const { courses, setCourses, isLoading } = useCourses();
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


  const courseId = typeof params.id === "string" ? params.id : "";

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === courseId),
    [courses, courseId]
  );
  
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
    return `Syllabus: ${selectedCourse.content.syllabus}\nAssignments: ${selectedCourse.content.assignments}\nPracticals: ${selectedCourse.content.practicals}`;
  };

  const handleTeacherMode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const concept = formData.get("concept") as string;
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
    const formData = new FormData(e.currentTarget);
    const concept = formData.get("concept") as string;
    const marks = formData.get("marks") as "8" | "16";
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

  const handleGenerateVisualization = async (prompt?: string) => {
    if (!prompt) return;
    setIsVisualizing(true);
    try {
      const result = await generateVisualization({ concept: prompt });
      setAiResult((prev) =>
        prev
          ? { ...prev, imageUrl: result.imageUrl }
          : { type: "visualization", content: "", imageUrl: result.imageUrl }
      );
    } catch (error) {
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
                <SidebarMenuButton onClick={() => router.push('/')} tooltip="New Course">
                  <PlusCircle />
                  <span>New Course</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>

            <div className="mt-4 mb-2 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
               {selectedCourse.name}
            </div>

            <SidebarMenu>
               {(Object.keys(selectedCourse.content) as ContentCategory[]).map(
                (cat) => (
                  <SidebarMenuItem key={cat}>
                    <SidebarMenuButton
                      onClick={() => setSelectedContentCategory(cat)}
                      isActive={selectedContentCategory === cat}
                      tooltip={cat.charAt(0).toUpperCase() + cat.slice(1)}
                    >
                      <FileText/>
                      <span>{cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              )}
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
           <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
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
            <div className="flex-1 lg:max-w-xl xl:max-w-2xl">
              <Card className="flex-1">
                <CardHeader>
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
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-4">
                    <Textarea
                      placeholder={`Paste your ${selectedContentCategory} here...`}
                      className="min-h-[200px] font-code text-sm"
                      value={content}
                      onChange={(e) =>
                        handleContentChange(
                          selectedContentCategory,
                          e.target.value
                        )
                      }
                    />
                    <div className="flex justify-end gap-2">
                      <Button variant="outline">
                        <Upload className="mr-2 h-4 w-4" />
                        Upload PDF
                      </Button>
                      <Button onClick={() => toast({ title: "Content Saved!"})}>Save Content</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="flex-1">
              <Tabs defaultValue="teacher" className="w-full">
                <div className="flex items-center justify-between">
                  <TabsList>
                    <TabsTrigger value="teacher">
                      <GraduationCap className="mr-2 h-4 w-4" />
                      Teacher Mode
                    </TabsTrigger>
                    <TabsTrigger value="exam">
                      <Sparkles className="mr-2 h-4 w-4" />
                      Exam Mode
                    </TabsTrigger>
                    <TabsTrigger
                      value="questions"
                      onClick={handleImportantQuestions}
                    >
                      <Lightbulb className="mr-2 h-4 w-4" />
                      Important Qs
                    </TabsTrigger>
                  </TabsList>
                </div>
                <TabsContent value="teacher" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Teacher Mode</CardTitle>
                      <CardDescription>
                        Get a detailed explanation of any concept, just like a
                        professor would teach.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleTeacherMode}>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="concept-teacher">Concept</Label>
                            <Input
                              id="concept-teacher"
                              name="concept"
                              placeholder="e.g., 'Normalization in DBMS'"
                              disabled={isGenerating}
                            />
                          </div>
                          <Button type="submit" disabled={isGenerating}>
                            {isGenerating ? "Generating..." : "Explain Concept"}
                          </Button>
                        </div>
                      </form>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="exam" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Exam Mode</CardTitle>
                      <CardDescription>
                        Generate exam-ready answers, structured for easy
                        memorization.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleExamMode}>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="concept-exam">Concept</Label>
                            <Input
                              id="concept-exam"
                              name="concept"
                              placeholder="e.g., 'What is a deadlock?'"
                              disabled={isGenerating}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Marks</Label>
                            <RadioGroup
                              defaultValue="8"
                              className="flex gap-4"
                              name="marks"
                            >
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem
                                  value="8"
                                  id="r1"
                                  disabled={isGenerating}
                                />
                                <Label htmlFor="r1">8 Marks</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem
                                  value="16"
                                  id="r2"
                                  disabled={isGenerating}
                                />
                                <Label htmlFor="r2">16 Marks</Label>
                              </div>
                            </RadioGroup>
                          </div>
                          <Button type="submit" disabled={isGenerating}>
                            {isGenerating ? "Generating..." : "Generate Answer"}
                          </Button>
                        </div>
                      </form>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              <div className="mt-4">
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
                {aiResult && (
                  <Card className="max-h-[60vh] overflow-y-auto">
                    <CardHeader>
                      <CardTitle className="capitalize">
                        {aiResult.type} Result
                      </CardTitle>
                      {aiResult.diagramPrompt && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-2"
                          onClick={() =>
                            handleGenerateVisualization(aiResult.diagramPrompt)
                          }
                          disabled={isVisualizing}
                        >
                          <BrainCircuit className="mr-2 h-4 w-4" />
                          {isVisualizing
                            ? "Generating..."
                            : "Generate Visualization"}
                        </Button>
                      )}
                    </CardHeader>
                    <CardContent>
                      {aiResult.imageUrl && (
                        <div className="mb-4">
                          <Image
                            src={aiResult.imageUrl}
                            alt="Generated visualization"
                            width={512}
                            height={512}
                            className="rounded-lg"
                          />
                        </div>
                      )}
                      <MarkdownRenderer content={aiResult.content} />
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </main>
        </SidebarInset>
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
