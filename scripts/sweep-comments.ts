type GitHubComment = {
  user?: { type?: string } | null;
};

export async function hasHumanCommentAfterLabel(
  request: <T>(endpoint: string) => Promise<T>,
  commentsEndpoint: string,
  labeledAt: Date
): Promise<boolean> {
  const since = encodeURIComponent(labeledAt.toISOString());

  for (let page = 1; ; page++) {
    const comments = await request<GitHubComment[]>(
      `${commentsEndpoint}?since=${since}&per_page=100&page=${page}`
    );

    if (comments.some((comment) => comment.user && comment.user.type !== "Bot")) {
      return true;
    }

    if (comments.length < 100) return false;
  }
}
