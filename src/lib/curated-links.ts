// src/lib/curated-links.ts
import type { CuratedLink } from '@/app/resources/actions';

export const curatedLinks: CuratedLink[] = [
    {
        type: 'link',
        title: 'React Official Docs',
        url: 'https://react.dev/',
        description: 'The official documentation for React, the library for web and native user interfaces.',
        tags: ['react', 'javascript', 'frontend', 'web development'],
    },
    {
        type: 'link',
        title: 'MDN Web Docs',
        url: 'https://developer.mozilla.org/',
        description: 'A comprehensive resource for web developers, covering HTML, CSS, and JavaScript.',
        tags: ['html', 'css', 'javascript', 'web standards'],
    },
    {
        type: 'pdf',
        title: 'Road to React',
        url: 'https://www.roadtoreact.com/',
        description: 'A free, in-depth guide to learning React by building a real-world application.',
        tags: ['react', 'javascript', 'ebook'],
    },
     {
        type: 'link',
        title: 'Python Official Docs',
        url: 'https://docs.python.org/3/',
        description: 'The official documentation for the Python programming language.',
        tags: ['python', 'programming', 'backend'],
    },
    {
        type: 'link',
        title: 'Real Python',
        url: 'https://realpython.com/',
        description: 'High-quality Python tutorials for developers of all skill levels.',
        tags: ['python', 'tutorial', 'data science', 'machine learning'],
    },
    {
        type: 'pdf',
        title: 'Automate the Boring Stuff with Python',
        url: 'https://automatetheboringstuff.com/',
        description: 'A free online book that teaches Python programming for beginners.',
        tags: ['python', 'ebook', 'automation'],
    },
    {
        type: 'link',
        title: 'GeeksforGeeks Data Structures',
        url: 'https://www.geeksforgeeks.org/data-structures/',
        description: 'A vast collection of articles and tutorials on various data structures.',
        tags: ['data structures', 'dsa', 'algorithms', 'programming'],
    },
    {
        type: 'link',
        title: 'CS50\'s Introduction to Computer Science',
        url: 'https://cs50.harvard.edu/x/2023/',
        description: 'Harvard University\'s introduction to the intellectual enterprises of computer science.',
        tags: ['computer science', 'cs'],
    },
];
