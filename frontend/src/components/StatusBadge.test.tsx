import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge } from './StatusBadge';

describe('StatusBadge', () => {
  it('게시글 상태를 한국어 라벨과 shadcn Badge variant 스타일로 렌더링한다', () => {
    render(
      <>
        <StatusBadge status="PUBLISHED" />
        <StatusBadge status="DRAFT" />
        <StatusBadge status="OFFLINE" />
      </>,
    );

    expect(screen.getByText('발행')).toHaveClass('bg-primary');
    expect(screen.getByText('초안')).toHaveClass('bg-secondary');
    expect(screen.getByText('오프라인')).toHaveClass('bg-destructive');
  });
});
