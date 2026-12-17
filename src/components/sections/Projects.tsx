import type { CSSProperties } from 'react'
import { projects } from '../../data/projects'
import { sections } from '../../data/sections'
import type { Project, ProjectLink } from '../../data/types'
import ButtonLink from '../common/ButtonLink'
import Reveal from '../common/Reveal'
import SectionHeader from '../common/SectionHeader'
import SectionLayout from '../common/SectionLayout'
import './Projects.css'

const section = sections.find((s) => s.id === 'projects')!

function ProjectLinkButton({ link, color }: { link: ProjectLink; color: string }) {
  return (
    <ButtonLink href={link.href} variant="card" external ariaLabel={link.ariaLabel}>
      {link.label}
      <span style={{ color }} aria-hidden="true">
        ↗
      </span>
    </ButtonLink>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const { id, number, file, color, name, subtitle, description, stack, links, featured } = project

  return (
    // The hover lift lives on the <article>, not on the Reveal wrapper.
    <article
      id={`proj-${id}`}
      className={featured ? 'project-card project-card--featured' : 'project-card'}
    >
      <div className="project-card__tab" aria-hidden="true">
        <span className="project-card__dot" style={{ background: color }} />
        {file}
        <span className="project-card__number">{number}</span>
      </div>

      <div className="project-card__body">
        {/* Title and subtitle sit 4px apart; the subtitle is a plain <p> read right after the heading. */}
        <div className="project-card__heading">
          <h3 className="project-card__title">{name}</h3>
          <p className="project-card__subtitle" style={{ color }}>
            {subtitle}
          </p>
        </div>
        <p className="project-card__description">{description}</p>

        <div className="project-card__stack">
          {stack.map((tag) => (
            <span key={tag} className="project-card__tag">
              {tag}
            </span>
          ))}
        </div>

        {links.length === 1 ? (
          <ProjectLinkButton link={links[0]} color={color} />
        ) : (
          <div className="project-card__links">
            {links.map((link) => (
              <ProjectLinkButton key={link.href} link={link} color={color} />
            ))}
          </div>
        )}
      </div>
    </article>
  )
}

function Projects() {
  const grid = (
    <ul className="projects__grid">
      {projects.map((project) => (
        <li
          key={project.id}
          className="projects__cell"
          style={{ '--col-span': project.colSpan } as CSSProperties}
        >
          <Reveal className="projects__reveal">
            <ProjectCard project={project} />
          </Reveal>
        </li>
      ))}
    </ul>
  )

  return (
    <SectionLayout id="projects" zone="left" align="end" zoneId="projhead" below={grid}>
      <SectionHeader section={section} />
      {section.intro && (
        <Reveal>
          <p className="projects__intro">{section.intro}</p>
        </Reveal>
      )}
    </SectionLayout>
  )
}

export default Projects
