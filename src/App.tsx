import { About } from './components/About';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Nav } from './components/Nav';
import { Projects, type AutoRepoItem } from './components/Projects';
import { Skills } from './components/Skills';
import { useScrollReveal } from './lib/useScrollReveal';
import autoRepoData from './data/auto-repos.json';
import { PROJECTS } from './data/projects';
import { AUTO_REPO_CUTOFF, excludeRepos, GITHUB_USER, NEW_BADGE_DAYS, pinned } from './data/projects.config';
import { filterAutoRepos, isNewRepo, orderProjects, type GitHubRepo } from './lib/projects';

// Pinned projects first, then the remaining hand-written ones, then repos published after the
// cutoff. All of it is resolved at build time from static data.
const projects = orderProjects(PROJECTS, pinned);
const pinnedProjects = projects.slice(0, pinned.length);
const autoRepos: AutoRepoItem[] = filterAutoRepos(autoRepoData.repos as GitHubRepo[], {
  user: GITHUB_USER,
  cutoff: AUTO_REPO_CUTOFF,
  excludeRepos,
  existing: PROJECTS,
}).map((repo, i) => ({ repo, isNew: i === 0 || isNewRepo(repo.created_at, __BUILD_DATE__, NEW_BADGE_DAYS) }));

export function App() {
  useScrollReveal();
  return (
    <>
      <a className="skip-link" href="#projects">
        Skip to projects
      </a>
      <Nav />
      <main>
        <Hero strip={pinnedProjects} />
        <Projects projects={projects} autoRepos={autoRepos} />
        <Skills />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
