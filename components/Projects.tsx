'use client';
import React, { useState } from 'react';
import type { GitHubRepo } from '@/lib/github';

const PER_PAGE = 5;

const languageColors: Record<string, string> = {
  TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5',
  Go: '#00ADD8', Rust: '#dea584', Java: '#b07219', 'C++': '#f34b7d',
  'C#': '#178600', C: '#555555', Ruby: '#701516', PHP: '#4F5D95',
  Swift: '#F05138', Kotlin: '#A97BFF', Lua: '#000080',
  Shell: '#89e051', HTML: '#e34c26', CSS: '#563d7c',
  Jupyter: '#DA5B0B', R: '#198CE7', Dart: '#00B4AB',
};

function getLanguageColor(lang: string | null): string {
  if (!lang) return '#6e7681';
  return languageColors[lang] || '#6e7681';
}

function truncate(text: string | null | undefined, max: number): string {
  if (!text) return 'No description provided.';
  return text.length > max ? text.slice(0, max).trimEnd() + '…' : text;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

const Projects = ({ repos }: { repos: GitHubRepo[] }) => {
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(repos.length / PER_PAGE);
  const start = page * PER_PAGE;
  const pageRepos = repos.slice(start, start + PER_PAGE);
  const topRow = pageRepos.slice(0, 3);
  const bottomRow = pageRepos.slice(3, 5);

  if (repos.length === 0) {
    return (
      <section className="py-xl px-sm md:px-xl reveal" id="projects">
        <div className="max-w-container-max mx-auto">
          <div className="flex flex-col items-center mb-xl text-center">
            <h2 className="font-headline-md text-headline-md text-primary">Featured Projects</h2>
            <div className="w-20 h-1 bg-tertiary-container mt-sm rounded-full" />
          </div>
          <p className="text-center text-on-surface-variant">Unable to load projects right now. Check back soon.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-xl px-sm md:px-xl reveal" id="projects">
      <div className="max-w-container-max mx-auto">
        <div className="flex flex-col items-center mb-xl text-center">
          <h2 className="font-headline-md text-headline-md text-primary">Featured Projects</h2>
          <div className="w-20 h-1 bg-tertiary-container mt-sm rounded-full" />
        </div>

        <div className="space-y-lg" key={page}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
            {topRow.map((repo) => (
              <RepoCard key={repo.id} repo={repo} />
            ))}
          </div>
          {bottomRow.length > 0 && (
            <div className="flex justify-center gap-lg flex-wrap">
              {bottomRow.map((repo) => (
                <div key={repo.id} className="w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1rem)] max-w-sm">
                  <RepoCard repo={repo} />
                </div>
              ))}
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-sm mt-xl">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0 ? true : undefined}
              suppressHydrationWarning
              className="flex items-center gap-xs px-md py-sm rounded-xl font-bold bg-surface-container-high text-primary hover:bg-surface-container-highest hover:scale-105 active:scale-95 transition-all duration-300 disabled:opacity-40 disabled:pointer-events-none"
            >
              <span className="material-symbols-outlined">arrow_back</span>
              Prev
            </button>
            <span className="px-md py-sm text-on-surface-variant font-medium">
              {page + 1} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1 ? true : undefined}
              suppressHydrationWarning
              className="flex items-center gap-xs px-md py-sm rounded-xl font-bold bg-primary text-on-primary hover:brightness-110 hover:scale-105 active:scale-95 transition-all duration-300 disabled:opacity-40 disabled:pointer-events-none"
            >
              Next
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

function RepoCard({ repo }: { repo: GitHubRepo }) {
  const lang = repo.language;
  const fallbackColor = getLanguageColor(lang);

  return (
    <div className="group flex flex-col bg-white/70 backdrop-blur-sm rounded-xl border border-outline-variant overflow-hidden hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(0,0,0,0.10)] hover:border-primary transition-all duration-300 h-full">
      <div className="relative h-48 overflow-hidden">
        <div
          className="w-full h-full flex items-center justify-center"
          style={{ background: `linear-gradient(135deg, ${fallbackColor}22, ${fallbackColor}44)` }}
        >
          <img
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            src={`https://opengraph.githubassets.com/1/${repo.full_name}`}
            alt={repo.name}
            onError={(e) => {
              const el = e.currentTarget;
              el.style.display = 'none';
            }}
          />
          <span className="absolute text-5xl opacity-20 font-bold select-none pointer-events-none" style={{ color: fallbackColor }}>
            {lang ?? 'Code'}
          </span>
        </div>
<a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
          >
            <span className="bg-white text-primary px-md py-xs rounded-full font-bold shadow-lg">View Details</span>
          </a>
        <div className="absolute top-3 right-3 flex items-center gap-xs bg-white/90 backdrop-blur-sm px-sm py-1 rounded-full text-xs font-bold text-on-surface shadow-sm">
          <span className="material-symbols-outlined text-sm">star</span>
          {repo.stargazers_count}
        </div>
      </div>
      <div className="p-md flex flex-col flex-grow">
        <div className="flex items-center gap-sm mb-xs">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: fallbackColor }} />
          <h3 className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors duration-300">
            {repo.name}
          </h3>
        </div>
        <p className="text-on-surface-variant font-body-base text-body-base mb-md flex-grow line-clamp-3">
          {truncate(repo.description || repo.readme, 120)}
        </p>
        <div className="flex flex-wrap gap-xs mb-md">
          {repo.topics.slice(0, 4).map((topic) => (
            <span key={topic} className="px-sm py-1 bg-surface-container text-primary text-sm font-medium rounded-full">
              {topic}
            </span>
          ))}
          {repo.language && !repo.topics.includes(repo.language) && (
            <span className="px-sm py-1 bg-surface-container text-primary text-sm font-medium rounded-full">
              {repo.language}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <a
            className="inline-flex items-center text-primary font-bold hover:underline gap-xs group/link"
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on GitHub
            <span className="material-symbols-outlined text-sm group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform duration-300">
              open_in_new
            </span>
          </a>
          <span className="text-xs text-on-surface-variant">{formatDate(repo.updated_at)}</span>
        </div>
      </div>
    </div>
  );
}

export default Projects;
