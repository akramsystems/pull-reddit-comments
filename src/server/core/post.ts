import { reddit } from '@devvit/web/server';

export const createPost = async () => {
  return await reddit.submitCustomPost({
    title: 'Reddit Comment Puller: r/shopify',
    textFallback: {
      text: 'Open this Devvit post to pull recent top comments from r/shopify.',
    },
  });
};
