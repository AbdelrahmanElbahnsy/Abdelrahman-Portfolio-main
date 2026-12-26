import { normalizeProjectTechnologies } from '../../../utils/projectTechnologies';

// STATUS INFERENCE
//
// Rules (in order of priority):
//   1. If project.status is "published" or "draft" → use it explicitly.
//   2. Legacy projects without a status field: infer from links.
//      Any valid link field → published.  No link fields → draft.
//
// Field aliases supported:
//   GitHub: github, githubLink, githubUrl, repo, repository
//   Live:   live, liveLink, liveUrl, demo
//
// NEVER writes inferred status back to Firestore.
// ─────────────────────────────────────────────────────────────────────────────
const hasValidLink = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const inferProjectStatus = (project) => {
  if (project.status === 'published' || project.status === 'draft') return project.status;
  if (
    hasValidLink(project.github) || hasValidLink(project.githubLink) ||
    hasValidLink(project.githubUrl) || hasValidLink(project.repo) ||
    hasValidLink(project.repository) || hasValidLink(project.live) ||
    hasValidLink(project.liveLink) || hasValidLink(project.liveUrl) ||
    hasValidLink(project.demo)
  ) return 'published';
  return 'draft';
};

const getGithubLink = (p) =>
  p.github || p.githubLink || p.githubUrl || p.repo || p.repository || '';

const getLiveLink = (p) =>
  p.live || p.liveLink || p.liveUrl || p.demo || '';

const getProjectTags = (project) => normalizeProjectTechnologies(project);

// ─────────────────────────────────────────────────────────────────────────────
// LIST-VIEW THUMBNAIL PLACEHOLDER
// ─────────────────────────────────────────────────────────────────────────────

export { hasValidLink, inferProjectStatus, getGithubLink, getLiveLink, getProjectTags };
