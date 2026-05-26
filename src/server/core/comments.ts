import { reddit } from '@devvit/web/server';

const SHOPIFY_SUBREDDIT = 'shopify';
const POST_LIMIT = 10;
const POST_PAGE_SIZE = 10;
const COMMENT_LIMIT = 1000;
const COMMENT_PAGE_SIZE = 100;
const COMMENT_LIMIT_PER_POST = 100;

export type CommentRow = {
  postTitle: string;
  postUrl: string;
  author: string;
  score: number;
  body: string;
  commentUrl: string;
  matchedKeywords: string[];
};

export type PullCommentsResult = {
  subreddit: string;
  timeframe: 'week';
  postsScanned: number;
  commentsRead: number;
  commentLimit: number;
  commentLimitPerPost: number;
  keywords: string[];
  comments: CommentRow[];
};

export type PullCommentsOptions = {
  keywords?: string[];
};

type PostSnapshot = {
  id: Parameters<typeof reddit.getComments>[0]['postId'];
  title: string;
  permalink: string;
};

type CommentSnapshot = {
  authorName: string;
  score: number;
  body: string;
  permalink: string;
};

export const normalizeKeywords = (keywords: string[]): string[] => {
  const seen = new Set<string>();
  const normalizedKeywords: string[] = [];

  for (const keyword of keywords) {
    const value = keyword.trim().toLowerCase();

    if (value.length === 0 || seen.has(value)) {
      continue;
    }

    seen.add(value);
    normalizedKeywords.push(value);
  }

  return normalizedKeywords.slice(0, 20);
};

export const getMatchedKeywords = (
  body: string,
  keywords: string[]
): string[] => {
  const bodyText = body.toLowerCase();

  return keywords.filter((keyword) => bodyText.includes(keyword));
};

export const buildCommentRow = (
  post: PostSnapshot,
  comment: CommentSnapshot,
  keywords: string[] = []
): CommentRow => {
  return {
    postTitle: post.title,
    postUrl: post.permalink,
    author: comment.authorName,
    score: comment.score,
    body: comment.body,
    commentUrl: comment.permalink,
    matchedKeywords: getMatchedKeywords(comment.body, keywords),
  };
};

export const pullShopifyComments = async (
  options: PullCommentsOptions = {}
): Promise<PullCommentsResult> => {
  const keywords = normalizeKeywords(options.keywords ?? []);
  const posts = await reddit
    .getTopPosts({
      subredditName: SHOPIFY_SUBREDDIT,
      timeframe: 'week',
      limit: POST_LIMIT,
      pageSize: POST_PAGE_SIZE,
    })
    .all();

  const comments: CommentRow[] = [];
  let commentsRead = 0;

  for (const post of posts) {
    if (commentsRead >= COMMENT_LIMIT) {
      break;
    }

    const remainingCommentSlots = COMMENT_LIMIT - commentsRead;
    const commentLimitForPost = Math.min(
      COMMENT_LIMIT_PER_POST,
      remainingCommentSlots
    );

    const postComments = await reddit
      .getComments({
        postId: post.id,
        sort: 'top',
        limit: commentLimitForPost,
        pageSize: Math.min(COMMENT_PAGE_SIZE, commentLimitForPost),
      })
      .all();

    for (const comment of postComments) {
      if (commentsRead >= COMMENT_LIMIT) {
        break;
      }

      if (comment.body.trim().length === 0) {
        continue;
      }

      commentsRead += 1;

      const row = buildCommentRow(post, comment, keywords);

      if (keywords.length > 0 && row.matchedKeywords.length === 0) {
        continue;
      }

      comments.push(row);
    }
  }

  return {
    subreddit: SHOPIFY_SUBREDDIT,
    timeframe: 'week',
    postsScanned: posts.length,
    commentsRead,
    commentLimit: COMMENT_LIMIT,
    commentLimitPerPost: COMMENT_LIMIT_PER_POST,
    keywords,
    comments,
  };
};
