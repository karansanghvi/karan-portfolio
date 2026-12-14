import type { CSSProperties } from 'react'
import { experience } from '../../data/experience'
import { sections } from '../../data/sections'
import type { Job } from '../../data/types'
import Reveal from '../common/Reveal'
import SectionHeader from '../common/SectionHeader'
import SectionLayout from '../common/SectionLayout'
import './Experience.css'

const section = sections.find((s) => s.id === 'experience')!

/** One commit on the timeline: a ring-coloured node and its card. */
function JobCard({ job, rolePrefix }: { job: Job; rolePrefix: string }) {
  return (
    <li className="experience__item" style={{ '--node-color': job.color } as CSSProperties}>
      <Reveal variant="left">
        <span className="experience__node" aria-hidden="true" />
        {/* The hover lift lives on this element, not on the Reveal wrapper. */}
        <article className="experience__card">
          <div className="experience__meta">
            <span className="experience__hash" aria-hidden="true">{job.hash}</span>
            <span className="experience__ref" aria-hidden="true">{job.ref}</span>
            <span className="experience__dates">{job.dates}</span>
          </div>
          <h3 className="experience__role">
            <span className="experience__prefix" aria-hidden="true">{rolePrefix} </span>
            {job.role}
          </h3>
          <p className="experience__org">{job.org}</p>
          <ul className="experience__points">
            {job.points.map((point) => (
              <li key={point} className="experience__point">
                <span className="experience__marker" aria-hidden="true">+</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </article>
      </Reveal>
    </li>
  )
}

function Experience() {
  const { rolePrefix, jobs } = experience

  return (
    <SectionLayout id="experience" zone="right">
      <SectionHeader section={section} />

      <ol className="experience__timeline">
        {jobs.map((job) => (
          <JobCard key={job.hash} job={job} rolePrefix={rolePrefix} />
        ))}
      </ol>
    </SectionLayout>
  )
}

export default Experience
