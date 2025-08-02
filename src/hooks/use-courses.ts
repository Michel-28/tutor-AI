
"use client";

import { useState, useEffect } from "react";
import type { Course } from "@/lib/types";
import { courses as initialCourses } from "@/lib/placeholder-data";

const storageKey = "tutor-ai-courses";

export function useCourses() {
  const [courses, setCourses] = useState<Course[] | null>(null);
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
    // We can only update if courses is not null
    if (courses === null) return;

    setCourses(prevCourses => {
        // Ensure prevCourses is not null before applying function
        const validPrevCourses = prevCourses ?? [];
        const coursesToStore = typeof newCourses === 'function' ? newCourses(validPrevCourses) : newCourses;
         try {
            localStorage.setItem(storageKey, JSON.stringify(coursesToStore));
        } catch (error) {
            console.error("Failed to save courses to localStorage", error);
        }
        return coursesToStore;
    });
  };

  return { courses: courses ?? [], setCourses: setAndStoreCourses, isLoading: isLoading || courses === null };
}
