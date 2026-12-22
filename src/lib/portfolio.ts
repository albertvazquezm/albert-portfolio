import { parse } from 'yaml';
import type { ComponentProps } from 'astro/types';
import type ProjectCard from '../components/ProjectCard.astro';
import profileYaml from '../data/profile.yaml?raw';
import projectsYaml from '../data/projects.yaml?raw';
import recommendationsYaml from '../data/recommendations.yaml?raw';

export const profile: {
  name: string;
  role: string;
  location: string;
  bio: string;
  links: { label: string; href: string }[];
} = parse(profileYaml);

export const projects: ComponentProps<typeof ProjectCard>['project'][] = parse(projectsYaml);
for (const project of projects) {
  if (project.company_logo?.startsWith('/')) {
    project.company_logo = `${import.meta.env.BASE_URL.replace(/\/$/, '')}${project.company_logo}`;
  }
}

export const recommendations: { name: string; role: string; date: string; company: string; text: string }[] = parse(recommendationsYaml);
