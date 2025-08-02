
// src/components/resource-finder.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Book, Youtube, Link as LinkIcon, Rss, ArrowLeft, Loader2, Bookmark, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fetchResources, ResourceResult } from '@/app/resources/actions';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
import { Badge } from './ui/badge';
import Image from 'next/image';
import { useMounted } from '@/hooks/use-mounted';

type StudyKitItem = {
    type: 'book' | 'video' | 'link' | 'pdf';
    title: string;
    url: string;
    thumbnail?: string;
    description?: string;
};

export function ResourceFinder() {
  const router = useRouter();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<ResourceResult | null>(null);
  const [studyKit, setStudyKit] = useState<StudyKitItem[]>([]);
  const isMounted = useMounted();


  useEffect(() => {
    try {
        const savedKit = localStorage.getItem('studyKit');
        if (savedKit) {
            setStudyKit(JSON.parse(savedKit));
        }
    } catch (error) {
        console.error("Could not load study kit from local storage", error);
    }
  }, []);

  const saveToStudyKit = (item: StudyKitItem) => {
    try {
        if (studyKit.some(kitItem => kitItem.url === item.url)) {
            toast({ title: 'Already in your kit!', variant: 'default' });
            return;
        }
        const newKit = [...studyKit, item];
        setStudyKit(newKit);
        localStorage.setItem('studyKit', JSON.stringify(newKit));
        toast({ title: 'Saved to your Study Kit!', description: item.title });
    } catch (error) {
        toast({ title: 'Error saving to kit', variant: 'destructive' });
    }
  };
  
  const removeFromStudyKit = (url: string) => {
      try {
          const newKit = studyKit.filter(item => item.url !== url);
          setStudyKit(newKit);
          localStorage.setItem('studyKit', JSON.stringify(newKit));
          toast({ title: 'Removed from your Study Kit.' });
      } catch (error) {
          toast({ title: 'Error removing from kit', variant: 'destructive' });
      }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      toast({ title: 'Please enter a search topic.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    setResults(null);

    try {
      const data = await fetchResources(query);
      setResults(data);
    } catch (error) {
      console.error(error);
      toast({
        title: 'An error occurred',
        description: 'Failed to fetch resources. Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-black">
      <div className="container mx-auto p-4 sm:p-6 md:p-8">
        <header className="relative flex items-center justify-center mb-8">
            <Button variant="ghost" size="icon" className="absolute left-0" onClick={() => router.push('/')}>
                <ArrowLeft/>
                <span className='sr-only'>Back to Dashboard</span>
            </Button>
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-purple-600 via-blue-500 to-green-500 text-transparent bg-clip-text">
              EduKit Resource Finder
            </h1>
            <p className="text-muted-foreground mt-2">
              Your one-stop destination for quality study materials.
            </p>
          </div>
        </header>

        <Card className="mb-8 shadow-lg border-2 border-transparent focus-within:border-primary transition-colors">
          <CardContent className="p-6">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-4">
              <div className='relative flex-grow w-full'>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search for any topic... e.g., 'React Hooks'"
                    className="w-full pl-10 h-12 text-lg"
                    disabled={isLoading}
                />
              </div>
              <Button type="submit" size="lg" className="w-full sm:w-auto h-12" disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin" /> : 'Find Resources'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {isLoading && (
            <div className="space-y-6">
                <Skeleton className="h-10 w-48 mx-auto" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({length: 6}).map((_, i) => (
                        <Card key={i}>
                            <CardHeader>
                                <Skeleton className="h-24 w-full" />
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        )}

        {results && (
          <Tabs defaultValue="books" className="w-full">
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-4">
              <TabsTrigger value="books"><Book className="mr-2"/>Books ({results.books?.length || 0})</TabsTrigger>
              <TabsTrigger value="videos"><Youtube className="mr-2"/>Videos ({results.videos?.length || 0})</TabsTrigger>
              <TabsTrigger value="links"><LinkIcon className="mr-2"/>Links ({results.links?.length || 0})</TabsTrigger>
              {isMounted && <TabsTrigger value="kit"><Bookmark className="mr-2"/>Study Kit ({studyKit.length})</TabsTrigger>}
            </TabsList>
            
            {results.quote && (
                <Card className="mb-6 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800">
                    <CardContent className="p-4">
                        <p className="text-center italic text-amber-800 dark:text-amber-200">"{results.quote}"</p>
                    </CardContent>
                </Card>
            )}

            <TabsContent value="books">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {results.books?.map(book => (
                        <Card key={book.id} className="flex flex-col overflow-hidden group">
                            <CardHeader className="p-0">
                                <Image src={book.thumbnail || 'https://placehold.co/300x400.png'} alt={book.title} width={300} height={400} className="w-full h-48 object-cover transition-transform group-hover:scale-105" data-ai-hint="book cover" />
                            </CardHeader>
                            <CardContent className="p-4 flex flex-col flex-grow">
                                <h3 className="font-bold line-clamp-2">{book.title}</h3>
                                <p className="text-xs text-muted-foreground line-clamp-1">{book.authors?.join(', ')}</p>
                                <p className="text-sm text-muted-foreground mt-2 line-clamp-3 flex-grow">{book.description}</p>
                                <div className="mt-4 flex gap-2">
                                    <Button asChild variant="secondary" className="flex-1">
                                        <a href={book.previewLink} target="_blank" rel="noopener noreferrer">Read</a>
                                    </Button>
                                    <Button onClick={() => saveToStudyKit({ type: 'book', title: book.title, url: book.previewLink, thumbnail: book.thumbnail, description: book.authors?.join(', ') })} variant="outline" size="icon">
                                        <Bookmark/>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </TabsContent>

            <TabsContent value="videos">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                     {results.videos?.map(video => (
                        <Card key={video.id} className="flex flex-col overflow-hidden group">
                            <CardHeader className="p-0 relative">
                                <Image src={video.thumbnail || 'https://placehold.co/400x225.png'} alt={video.title} width={400} height={225} className="w-full h-auto object-cover transition-transform group-hover:scale-105" data-ai-hint="video thumbnail" />
                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                    <Youtube className="h-12 w-12 text-white/80" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 flex flex-col flex-grow">
                                <h3 className="font-bold line-clamp-2">{video.title}</h3>
                                <p className="text-xs text-muted-foreground line-clamp-1">{video.channelTitle}</p>
                                <div className="mt-auto pt-4 flex gap-2">
                                    <Button asChild variant="destructive" className="flex-1">
                                        <a href={video.url} target="_blank" rel="noopener noreferrer">Watch</a>
                                    </Button>
                                    <Button onClick={() => saveToStudyKit({ type: 'video', title: video.title, url: video.url, thumbnail: video.thumbnail, description: video.channelTitle })} variant="outline" size="icon">
                                        <Bookmark/>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </TabsContent>

            <TabsContent value="links">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {results.links?.map((link, i) => (
                        <Card key={i} className="group hover:border-primary transition-colors">
                            <a href={link.url} target="_blank" rel="noopener noreferrer">
                                <CardContent className="p-4">
                                    <div className="flex gap-4 items-center">
                                        <div className="p-3 bg-primary/10 rounded-lg">
                                            {link.type === 'pdf' ? <Book className="h-6 w-6 text-primary"/> : <LinkIcon className="h-6 w-6 text-primary"/>}
                                        </div>
                                        <div>
                                            <h3 className="font-bold">{link.title}</h3>
                                            <p className="text-sm text-muted-foreground line-clamp-2">{link.description}</p>
                                            <Badge variant="outline" className="mt-2">{link.type}</Badge>
                                        </div>
                                    </div>
                                </CardContent>
                            </a>
                             <div className="p-4 pt-0">
                                <Button onClick={() => saveToStudyKit({ type: link.type, title: link.title, url: link.url, description: link.description })} variant="outline" size="sm" className="w-full">
                                    <Bookmark className="mr-2"/> Save to Kit
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            </TabsContent>
            
             {isMounted && <TabsContent value="kit">
                <Card>
                    <CardHeader>
                        <CardTitle>My Study Kit</CardTitle>
                        <CardDescription>All your saved resources in one place. This is stored in your browser.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {studyKit.length === 0 ? (
                            <p className="text-muted-foreground text-center py-8">Your study kit is empty. Save some resources!</p>
                        ) : (
                            <div className="space-y-4">
                                {studyKit.map(item => (
                                    <div key={item.url} className="flex items-center gap-4 p-2 rounded-lg hover:bg-muted/50">
                                        {item.thumbnail ? (
                                            <Image src={item.thumbnail} alt={item.title} width={60} height={60} className="w-16 h-16 object-cover rounded-md" />
                                        ) : (
                                            <div className="w-16 h-16 bg-muted rounded-md flex items-center justify-center">
                                                <Book className="h-8 w-8 text-muted-foreground" />
                                            </div>
                                        )}
                                        <div className="flex-grow">
                                            <a href={item.url} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">{item.title}</a>
                                            <p className="text-sm text-muted-foreground line-clamp-1">{item.description}</p>
                                        </div>
                                        <Badge variant="secondary">{item.type}</Badge>
                                        <Button variant="ghost" size="icon" onClick={() => removeFromStudyKit(item.url)}>
                                            <Trash2 className="text-destructive"/>
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </TabsContent>}
          </Tabs>
        )}
      </div>
    </div>
  );
}

    