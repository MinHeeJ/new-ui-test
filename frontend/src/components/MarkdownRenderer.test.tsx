import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarkdownRenderer } from './MarkdownRenderer';

describe('MarkdownRenderer', () => {
  it('GFM, raw HTML, 코드블록을 Markdown 콘텐츠로 렌더링한다', () => {
    const content = `# 문서 제목

- [x] 완료 항목

<div data-testid="raw-html">HTML 허용</div>

\`\`\`ts
const answer: number = 42;
\`\`\``;

    const { container } = render(<MarkdownRenderer content={content} />);

    expect(screen.getByRole('heading', { name: '문서 제목' })).toBeInTheDocument();
    expect(screen.getByText('완료 항목')).toBeInTheDocument();
    expect(screen.getByTestId('raw-html')).toHaveTextContent('HTML 허용');
    expect(container.querySelector('pre code')).toHaveTextContent('const answer: number = 42;');
  });
});
