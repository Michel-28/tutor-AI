
"use client";

import { useState, useEffect } from "react";
import type { Course } from "@/lib/types";
import { courses as initialCourses } from "@/lib/placeholder-data";

const storageKey = "tutor-ai-courses";

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // This code now runs only on the client, after the component has mounted.
    try {
      const storedCourses = localStorage.getItem(storageKey);
      if (storedCourses) {
        setCourses(JSON.parse(storedCourses));
      } else {
        // If nothing is in storage, use the initial placeholder data
        setCourses(initialCourses);
        localStorage.setItem(storageKey, JSON.stringify(initialCourses));
      }
    } catch (error) {
      console.error("Failed to load courses from localStorage", error);
      // Fallback to initial data in case of error
      setCourses(initialCourses);
    } finally {
      setIsLoading(false);
    }
  }, []); // Empty dependency array ensures this runs once on mount.

  const setAndStoreCourses = (newCourses: Course[] | ((prev: Course[]) => Course[])) => {
    // We need to handle the function update form of setState
    setCourses(prevCourses => {
        const coursesToStore = typeof newCourses === 'function' ? newCourses(prevCourses) : newCourses;
         try {
            localStorage.setItem(storageKey, JSON.stringify(coursesToStore));
        } catch (error) {
            console.error("Failed to save courses to localStorage", error);
        }
        return coursesToStore;
    });
  };

  return { courses, setCourses: setAndStoreCourses, isLoading };
}
