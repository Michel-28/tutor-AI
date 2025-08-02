
"use client";

import { useState, useEffect } from "react";
import type { Course } from "@/lib/types";
import { courses as initialCourses } from "@/lib/placeholder-data";

const storageKey = "tutor-ai-courses";

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedCourses = localStorage.getItem(storageKey);
      if (storedCourses) {
        setCourses(JSON.parse(storedCourses));
      } else {
        setCourses(initialCourses);
        localStorage.setItem(storageKey, JSON.stringify(initialCourses));
      }
    } catch (error) {
      console.error("Failed to load courses from localStorage", error);
      setCourses(initialCourses);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setAndStoreCourses = (newCourses: Course[] | ((prev: Course[]) => Course[])) => {
    const coursesToStore = typeof newCourses === 'function' ? newCourses(courses) : newCourses;
     try {
        localStorage.setItem(storageKey, JSON.stringify(coursesToStore));
    } catch (error) {
        console.error("Failed to save courses to localStorage", error);
    }
    setCourses(coursesToStore);
  };

  return { courses, setCourses: setAndStoreCourses, isLoading };
}
