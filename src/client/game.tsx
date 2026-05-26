import './index.css';

import { showToast, navigateTo } from '@devvit/web/client';
import type { inferRouterOutputs } from '@trpc/server';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';

import type { AppRouter } from '../server/trpc';
import { trpc } from './trpc';

type RouterOutputs = inferRouterOutputs<AppRouter>;
type PullCommentsResult = RouterOutputs['comments']['pullShopify'];
type CommentRow = PullCommentsResult['comments'][number];

const DISPLAY_LIMIT = 50;

const parseKeywords = (value: string): string[] => {
  const seen = new Set<string>();
  const keywords: string[] = [];

  for (const keyword of value.split(/[\n,]+/)) {
    const normalizedKeyword = keyword.trim().toLowerCase();

    if (normalizedKeyword.length === 0 || seen.has(normalizedKeyword)) {
      continue;
    }

    seen.add(normalizedKeyword);
    keywords.push(normalizedKeyword);
  }

  return keywords.slice(0, 20);
};

const redditUrl = (url: string): string => {
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  return `https://www.reddit.com${url}`;
};

const escapeCsvCell = (value: string | number): string => {
  const text = String(value);
  return `"${text.replaceAll('"', '""')}"`;
};

const commentsToCsv = (comments: CommentRow[]): string => {
  const headers = [
    'postTitle',
    'postUrl',
    'author',
    'score',
    'body',
    'matchedKeywords',
    'commentUrl',
  ];

  const rows = comments.map((comment) => [
    comment.postTitle,
    redditUrl(comment.postUrl),
    comment.author,
    comment.score,
    comment.body,
    comment.matchedKeywords.join('; '),
    redditUrl(comment.commentUrl),
  ]);

  return [
    headers.join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\n');
};

const CommentPreview = ({ comment }: { comment: CommentRow }) => {
  return (
    <article className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-950">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="line-clamp-2 text-sm font-semibold text-gray-950 dark:text-gray-100">
            {comment.postTitle}
          </h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            u/{comment.author || 'unknown'} · score {comment.score}
          </p>
          {comment.matchedKeywords.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {comment.matchedKeywords.map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-[#a12b00] dark:bg-orange-950 dark:text-orange-200"
                >
                  {keyword}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
            onClick={() => navigateTo(redditUrl(comment.postUrl))}
          >
            Post
          </button>
          <button
            className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
            onClick={() => navigateTo(redditUrl(comment.commentUrl))}
          >
            Comment
          </button>
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 whitespace-pre-wrap text-gray-800 dark:text-gray-200">
        {comment.body}
      </p>
    </article>
  );
};

export const App = () => {
  const [result, setResult] = useState<PullCommentsResult | null>(null);
  const [keywordInput, setKeywordInput] = useState('');
  const [status, setStatus] = useState(
    'Ready to pull top weekly comments from r/shopify.'
  );
  const [loading, setLoading] = useState(false);

  const pullComments = async () => {
    const keywords = parseKeywords(keywordInput);

    setLoading(true);
    setStatus(
      keywords.length > 0
        ? `Pulling top weekly r/shopify comments matching ${keywords.length} keyword${keywords.length === 1 ? '' : 's'}.`
        : 'Pulling top 10 weekly r/shopify threads, up to 100 comments per thread.'
    );

    try {
      const data = await trpc.comments.pullShopify.mutate({ keywords });
      setResult(data);
      setStatus(
        data.keywords.length > 0
          ? `Done. Matched ${data.comments.length} of ${data.commentsRead} comments read.`
          : `Done. Pulled ${data.comments.length} comments.`
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error occurred.';
      setStatus(`Failed to pull comments: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyCsv = async () => {
    if (!result || result.comments.length === 0) {
      showToast('No comments to copy yet.');
      return;
    }

    try {
      await navigator.clipboard.writeText(commentsToCsv(result.comments));
      showToast(`Copied ${result.comments.length} comments as CSV.`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Clipboard is unavailable.';
      setStatus(`Could not copy CSV: ${message}`);
      showToast('Could not copy CSV.');
    }
  };

  const comments = result?.comments ?? [];
  const displayedComments = comments.slice(0, DISPLAY_LIMIT);
  const keywords = parseKeywords(keywordInput);

  return (
    <main className="min-h-screen bg-gray-50 text-gray-950 dark:bg-gray-950 dark:text-gray-100">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
        <section className="flex flex-col gap-4 border-b border-gray-200 pb-5 md:flex-row md:items-end md:justify-between dark:border-gray-800">
          <div>
            <p className="text-sm font-medium text-[#d93900] dark:text-orange-400">
              r/shopify
            </p>
            <h1 className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">
              Reddit Comment Puller
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600 dark:text-gray-300">
              Pulls the top 10 weekly threads from r/shopify and reads comments
              sequentially with a 1,000 comment cap.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              className="rounded-md bg-[#d93900] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c23300] disabled:cursor-not-allowed disabled:bg-gray-400 dark:bg-orange-600 dark:hover:bg-orange-700"
              onClick={() => void pullComments()}
              disabled={loading}
            >
              {loading ? 'Pulling...' : 'Pull Comments'}
            </button>
            <button
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800"
              onClick={() => void copyCsv()}
              disabled={loading || comments.length === 0}
            >
              Copy CSV
            </button>
          </div>
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <label
            className="text-sm font-semibold text-gray-950 dark:text-white"
            htmlFor="keywords"
          >
            Keywords
          </label>
          <textarea
            className="mt-2 min-h-24 w-full resize-y rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-950 outline-none focus:border-[#d93900] focus:ring-2 focus:ring-orange-100 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-orange-500 dark:focus:ring-orange-950"
            id="keywords"
            maxLength={500}
            onChange={(event) => setKeywordInput(event.target.value)}
            placeholder="refund, checkout, inventory"
            value={keywordInput}
          />
          {keywords.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {keywords.map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                >
                  {keyword}
                </span>
              ))}
            </div>
          )}
        </section>

        <section className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <p className="text-xs font-medium text-gray-500 uppercase dark:text-gray-400">
              Comments
            </p>
            <p className="mt-1 text-2xl font-bold">{comments.length}</p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <p className="text-xs font-medium text-gray-500 uppercase dark:text-gray-400">
              Threads Scanned
            </p>
            <p className="mt-1 text-2xl font-bold">
              {result?.postsScanned ?? 0}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <p className="text-xs font-medium text-gray-500 uppercase dark:text-gray-400">
              Read
            </p>
            <p className="mt-1 text-2xl font-bold">
              {result?.commentsRead ?? 0}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <p className="text-xs font-medium text-gray-500 uppercase dark:text-gray-400">
              Limit
            </p>
            <p className="mt-1 text-2xl font-bold">
              {result?.commentLimit ?? 1000}
            </p>
          </div>
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-sm text-gray-700 dark:text-gray-200">{status}</p>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Requests are sent only when you press the button. Comments are read
            sequentially, capped at 100 per thread and 1,000 read total.
          </p>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-gray-950 dark:text-white">
              Preview
            </h2>
            {comments.length > DISPLAY_LIMIT && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Showing first {DISPLAY_LIMIT} of {comments.length}
              </p>
            )}
          </div>

          {displayedComments.length > 0 ? (
            displayedComments.map((comment, index) => (
              <CommentPreview
                key={`${comment.commentUrl}-${index}`}
                comment={comment}
              />
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
              No comments pulled yet.
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
