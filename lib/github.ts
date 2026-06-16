export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  readme: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
}

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^#{1,6}\s/gm, '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/`{1,2}([^`]+)`{1,2}/g, '$1')
    .replace(/^>\s/gm, '')
    .replace(/^[-*+]\s/gm, '')
    .replace(/^\d+\.\s/gm, '')
    .replace(/<\/?[^>]+(>|$)/g, '')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

async function fetchReadme(fullName: string, headers: Record<string, string>): Promise<string | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${fullName}/readme`, {
      headers: { ...headers, Accept: 'application/vnd.github.raw+json' },
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data.content ?? '';
    if (!content) return null;
    const decoded = Buffer.from(content, 'base64').toString('utf-8');
    return stripMarkdown(decoded);
  } catch {
    return null;
  }
}

export async function fetchGitHubRepos(username: string): Promise<GitHubRepo[]> {
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'portfolio',
  };

  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const url = `https://api.github.com/users/${username}/repos?per_page=100&sort=updated&direction=desc`;

  const res = await fetch(url, {
    headers,
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    console.error(`GitHub API error: ${res.status} ${res.statusText}`);
    if (res.status === 403) console.error('Rate limited. Add GITHUB_TOKEN env var for higher limits.');
    return [];
  }

  const allRepos: GitHubRepo[] = await res.json();

  const sortedByStars = [...allRepos].sort((a, b) => b.stargazers_count - a.stargazers_count);
  const sortedByUpdated = [...allRepos].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
  );

  const selected: GitHubRepo[] = [];
  const seenIds = new Set<number>();

  for (const repo of sortedByStars) {
    if (selected.length >= 3) break;
    if (!seenIds.has(repo.id)) {
      selected.push(repo);
      seenIds.add(repo.id);
    }
  }

  for (const repo of sortedByUpdated) {
    if (selected.length >= 10) break;
    if (!seenIds.has(repo.id)) {
      selected.push(repo);
      seenIds.add(repo.id);
    }
  }

  await Promise.all(
    selected.map(async (repo) => {
      if (!repo.description) {
        repo.readme = await fetchReadme(repo.full_name, headers);
      } else {
        repo.readme = null;
      }
    }),
  );

  return selected;
}
