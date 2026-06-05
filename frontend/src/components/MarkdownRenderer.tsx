import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeHighlight from 'rehype-highlight';
import { Card, CardContent } from '@/components/ui/card';
export function MarkdownRenderer({ content }: { content: string }) { return <Card><CardContent className="prose prose-slate max-w-none p-6 dark:prose-invert"><ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeHighlight]}>{content}</ReactMarkdown></CardContent></Card>; }
