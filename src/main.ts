import './styles.css';
import { marked } from 'marked';
import {
  Chart,
  RadarController,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';

Chart.register(
  RadarController,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

import contentRaw from '../content.md?raw';

type Profile = {
  name: string;
  title: string;
  tagline: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
};

type Job = {
  company: string;
  role: string;
  period: string;
  location: string;
  highlights: string[];
};

type Project = {
  title: string;
  tag: string;
  summary: string;
  impact: string;
  tech: string[];
};

type Skill = { name: string; score: number };

function parseSections(md: string): Record<string, string> {
  const result: Record<string, string> = {};
  const re = /---SECTION:([A-Z_]+)---\s*\n([\s\S]*?)\n---END---/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md)) !== null) {
    result[m[1]] = m[2].trim();
  }
  return result;
}

function parseProfile(block: string): Profile {
  const obj: Record<string, string> = {};
  for (const line of block.split('\n')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (key) obj[key] = val;
  }
  return obj as unknown as Profile;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function setText(selector: string, value: string) {
  document.querySelectorAll(selector).forEach((el) => {
    el.textContent = value;
  });
}

function renderHero(container: HTMLElement, md: string) {
  container.innerHTML = marked.parse(md) as string;
}

function renderAbout(container: HTMLElement, md: string) {
  container.innerHTML = marked.parse(md) as string;
}

function renderExperience(container: HTMLElement, json: string) {
  const jobs: Job[] = JSON.parse(json);
  container.classList.add('timeline');
  container.innerHTML = jobs
    .map((job, i) => {
      const side = i % 2 === 0 ? 'md:pr-12 md:text-right md:mr-auto' : 'md:pl-12 md:ml-auto';
      return `
      <div class="relative md:w-1/2 ${side} mb-10 pl-10 md:pl-0">
        <div class="absolute left-2 md:left-auto ${i % 2 === 0 ? 'md:-right-3' : 'md:-left-3'} top-2 h-6 w-6 rounded-full bg-white dark:bg-slate-950 ring-4 ring-brand-500 shadow-lg"></div>
        <div class="card">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h3 class="font-display text-xl font-bold">${job.company}</h3>
            <span class="text-xs font-medium px-2 py-0.5 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300">${job.period}</span>
          </div>
          <p class="mt-1 text-sm font-medium text-slate-700 dark:text-slate-300">${job.role}</p>
          <p class="text-xs text-slate-500 dark:text-slate-400">${job.location}</p>
          <ul class="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400 ${i % 2 === 0 ? 'md:text-right' : ''}">
            ${job.highlights
              .map(
                (h) =>
                  `<li class="leading-relaxed">${h}</li>`
              )
              .join('')}
          </ul>
        </div>
      </div>`;
    })
    .join('');
}

function renderProjects(container: HTMLElement, json: string) {
  const projects: Project[] = JSON.parse(json);
  container.innerHTML = projects
    .map(
      (p) => `
    <article class="card group" data-mouse>
      <div class="flex items-start justify-between gap-3">
        <h3 class="font-display text-lg font-bold group-hover:text-brand-600 dark:group-hover:text-brand-400 transition">${p.title}</h3>
        <span class="shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">${p.tag}</span>
      </div>
      <p class="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">${p.summary}</p>
      <div class="mt-4 text-sm font-semibold text-brand-600 dark:text-brand-400">${p.impact}</div>
      <div class="mt-4 flex flex-wrap gap-1.5">
        ${p.tech
          .map(
            (t) =>
              `<span class="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">${t}</span>`
          )
          .join('')}
      </div>
    </article>`
    )
    .join('');

  container.querySelectorAll<HTMLElement>('[data-mouse]').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

function renderSkills(json: string) {
  const skills: Skill[] = JSON.parse(json);
  const canvas = document.getElementById('skills-chart') as HTMLCanvasElement;
  const legend = document.getElementById('skills-legend')!;
  legend.innerHTML = skills
    .map(
      (s) =>
        `<span class="text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">${s.name} · <span class="font-semibold text-brand-600 dark:text-brand-400">${s.score}</span></span>`
    )
    .join('');

  const buildChart = () => {
    const isDark = document.documentElement.classList.contains('dark');
    const grid = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(100,116,139,0.2)';
    const tick = isDark ? 'rgba(226,232,240,0.7)' : 'rgba(51,65,85,0.75)';

    if ((canvas as any)._chart) (canvas as any)._chart.destroy();
    (canvas as any)._chart = new Chart(canvas, {
      type: 'radar',
      data: {
        labels: skills.map((s) => s.name),
        datasets: [
          {
            label: 'Proficiency',
            data: skills.map((s) => s.score),
            backgroundColor: 'rgba(59, 99, 245, 0.25)',
            borderColor: 'rgba(59, 99, 245, 1)',
            pointBackgroundColor: 'rgba(168, 85, 247, 1)',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: 'rgba(59, 99, 245, 1)',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: { legend: { display: false } },
        scales: {
          r: {
            suggestedMin: 0,
            suggestedMax: 100,
            angleLines: { color: grid },
            grid: { color: grid },
            pointLabels: { color: tick, font: { size: 12, weight: 600 as any } },
            ticks: { display: false, stepSize: 20 },
          },
        },
      },
    });
  };
  buildChart();
  // Rebuild on theme change
  const obs = new MutationObserver(buildChart);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}

function renderAchievements(container: HTMLElement, md: string) {
  container.innerHTML = marked.parse(md) as string;
}

function wireContact(profile: Profile, introMd: string) {
  (document.getElementById('contact-intro') as HTMLElement).innerHTML = marked.parse(introMd) as string;

  setText('[data-email]', profile.email);
  setText('[data-phone]', profile.phone);
  (document.getElementById('contact-email') as HTMLAnchorElement).href = `mailto:${profile.email}`;
  (document.getElementById('contact-phone') as HTMLAnchorElement).href = `tel:${profile.phone.replace(/[^0-9+]/g, '')}`;
  (document.getElementById('contact-linkedin') as HTMLAnchorElement).href = profile.linkedin;

  const form = document.getElementById('contact-form') as HTMLFormElement;
  const status = document.getElementById('contact-status') as HTMLElement;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = (data.get('name') as string) || '';
    const body = (data.get('message') as string) || '';
    const subject = `Portfolio contact — ${name}`;
    const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body + '\n\n— ' + name)}`;
    window.location.href = mailto;
    status.textContent = 'Opening your mail client…';
    setTimeout(() => (status.textContent = ''), 4000);
  });
}

function wireTheme() {
  const btn = document.getElementById('theme-toggle')!;
  btn.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });
}

function wireMobileMenu() {
  const btn = document.getElementById('menu-toggle')!;
  const menu = document.getElementById('mobile-menu')!;
  btn.addEventListener('click', () => menu.classList.toggle('hidden'));
  menu.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => menu.classList.add('hidden'))
  );
}

function main() {
  const sections = parseSections(contentRaw);
  const profile = parseProfile(sections.PROFILE || '');

  // Apply profile to static DOM hooks
  document.title = `${profile.name} · ${profile.title}`;
  setText('[data-name]', profile.name);
  setText('[data-title]', profile.title);
  setText('[data-location]', profile.location);
  setText('[data-initials]', initials(profile.name));
  (document.getElementById('year') as HTMLElement).textContent = String(new Date().getFullYear());

  renderHero(document.getElementById('hero-content')!, sections.HERO || '');
  renderAbout(document.getElementById('about-content')!, sections.ABOUT || '');
  renderExperience(document.getElementById('experience-content')!, sections.EXPERIENCE || '[]');
  renderProjects(document.getElementById('projects-content')!, sections.PROJECTS || '[]');
  renderSkills(sections.SKILLS || '[]');
  renderAchievements(document.getElementById('achievements-content')!, sections.ACHIEVEMENTS || '');
  wireContact(profile, sections.CONTACT || '');
  wireTheme();
  wireMobileMenu();

  // Reveal-on-scroll
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          (e.target as HTMLElement).classList.add('animate-fade-up');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('section > *').forEach((el) => io.observe(el));
}

main();
