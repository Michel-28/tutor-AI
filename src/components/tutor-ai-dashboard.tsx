
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Book,
  BotMessageSquare,
  BrainCircuit,
  Code,
  Database,
  GraduationCap,
  HardDrive,
  Moon,
  Network,
  PlusCircle,
  Star,
  Sun,
  User,
  Search,
} from "lucide-react";
import { useTheme } from "next-themes";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserNav } from "@/components/user-nav";
import { Logo } from "@/components/logo";
import { user } from "@/lib/placeholder-data";
import type { Course } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useCourses } from "@/hooks/use-courses";
import { Skeleton } from "./ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";

// Mapping of course names to icons
const courseIcons: { [key: string]: React.ElementType } = {
  "Data Structures": Code,
  "Database Management": Database,
  "Operating Systems": HardDrive,
  "Computer Networks": Network,
  OOPs: Star,
  default: Book,
};

export function TutorAiDashboard() {
  const router = useRouter();
  const { setTheme, theme } = useTheme();
  const { courses, setCourses, isLoading } = useCourses();
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseCode, setNewCourseCode] = useState("");
  const isMounted = useMounted();

  const handleCourseClick = (courseId: string) => {
    router.push(`/course/${courseId}`);
  };
  
  const handleResourceFinderClick = () => {
    router.push('/resources');
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;

    const newCourse: Course = {
      id: newCourseName.toLowerCase().replace(/\s+/g, "-") + "-" + Math.random().toString(36).substring(2,7),
      name: newCourseName,
      subjectCode: newCourseCode,
      year: "3rd Year", // Default or get from user
      semester: "5th", // Default or get from user
      content: {
        syllabus: "",
        mid1: "",
        mid2: "",
        semester: "",
        practicals: "",
        assignments: "",
      },
      uploadedFiles: [],
    };

    setCourses([...courses, newCourse]);
    setNewCourseName("");
    setNewCourseCode("");
    setIsAddCourseOpen(false);
    router.push(`/course/${newCourse.id}`);
  };

  const getCourseIcon = (courseName: string) => {
    const Icon =
      Object.entries(courseIcons).find(([key]) =>
        courseName.includes(key)
      )?.[1] || courseIcons.default;
    return <Icon className="h-10 w-10 text-primary" />;
  };
  
  const renderLoading = () => (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="flex flex-col items-center justify-center p-6">
                <Skeleton className="mb-4 h-10 w-10 rounded-full" />
                <Skeleton className="h-6 w-3/4 mb-2 rounded" />
                <Skeleton className="h-4 w-1/2 rounded" />
            </CardContent>
          </Card>
        ))}
    </div>
  );

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background px-6">
        <Logo />
        <div className="flex items-center gap-4">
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
      </header>
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">My Dashboard</h1>
          <p className="text-muted-foreground">
            Select a course, find resources, or add a new course to get started.
          </p>
        </div>
        {(isLoading || !isMounted) ? renderLoading() : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <Card
                className="group col-span-1 cursor-pointer border-2 border-dashed bg-gradient-to-br from-purple-50 via-blue-50 to-green-50 p-6 transition-all hover:border-primary hover:shadow-lg dark:from-purple-950/50 dark:via-blue-950/50 dark:to-green-950/50"
                onClick={handleResourceFinderClick}
              >
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 rounded-full bg-primary/10 p-3">
                    <Search className="h-10 w-10 text-primary" />
                  </div>
                  <p className="text-lg font-semibold text-primary">Resource Finder</p>
                  <p className="text-xs text-muted-foreground">
                    Find books, videos, and more.
                  </p>
                </div>
              </Card>

              {courses.map((course) => (
                <Card
                  key={course.id}
                  className="group cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1"
                  onClick={() => handleCourseClick(course.id)}
                >
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {course.subjectCode}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center justify-center p-6 pt-2">
                    <div className="mb-4">{getCourseIcon(course.name)}</div>
                    <p className="text-center text-lg font-semibold">
                      {course.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {course.year} &middot; {course.semester} Sem
                    </p>
                  </CardContent>
                </Card>
              ))}
              <Card
                className="group flex cursor-pointer flex-col items-center justify-center border-2 border-dashed bg-transparent p-6 transition-colors hover:border-primary hover:bg-primary/5"
                onClick={() => setIsAddCourseOpen(true)}
              >
                <PlusCircle className="h-10 w-10 text-muted-foreground transition-colors group-hover:text-primary" />
                <p className="mt-4 font-semibold text-muted-foreground transition-colors group-hover:text-primary">
                  Add New Course
                </p>
              </Card>
            </div>
          )}
      </main>

      <Dialog open={isAddCourseOpen} onOpenChange={setIsAddCourseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a New Course</DialogTitle>
            <DialogDescription>
              Enter the details for the course you want to add.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddCourse}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="course-name" className="text-right">
                  Course Name
                </Label>
                <Input
                  id="course-name"
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  className="col-span-3"
                  placeholder="e.g., Computer Networks"
                  required
                />
              </div>
               <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="course-code" className="text-right">
                  Course Code
                </Label>
                <Input
                  id="course-code"
                  value={newCourseCode}
                  onChange={(e) => setNewCourseCode(e.target.value)}
                  className="col-span-3"
                  placeholder="e.g., CS404"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Add Course</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

    