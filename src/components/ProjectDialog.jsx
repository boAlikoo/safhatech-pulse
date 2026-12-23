import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import Photo from './Photo.jsx';
import { projectMeta } from '../utils/projects.js';

// Full view of a coach profile or a club photo. `projects` is the currently shown list, so
// Previous and Next stay within the visitor's chosen category. `noun` names the items in
// button labels. Without `onInquire` (the photo lightbox) the inquiry button is hidden.
export default function ProjectDialog({ projects, index, onNavigate, onClose, onInquire, noun = 'coach', inquireLabel = 'Book a session with this coach' }) {
  const dialog = useRef(null);
  const project = projects[index];
  const many = projects.length > 1;

  useEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement;
    element.showModal();
    return () => {
      if (element.open) element.close();
      trigger?.focus({ preventScroll: true });
    };
  }, []);

  function step(direction) {
    onNavigate((index + direction + projects.length) % projects.length);
  }

  function onKeyDown(event) {
    if (!many || event.target.closest('button')) return;
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  }

  return (
    <dialog ref={dialog} className={'project-dialog' + (project.title ? '' : ' is-photo')} aria-labelledby="project-title" onKeyDown={onKeyDown}
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="project-dialog-photo"><Photo image={project} eager /></div>
      <div className="project-dialog-copy">
        <div className="dialog-header">
          <p className="eyebrow">{projectMeta(project) || noun}</p>
          <button className="icon-button" type="button" onClick={onClose} aria-label={'Close ' + noun + ' details'}><X size={22} aria-hidden="true" /></button>
        </div>
        <h2 id="project-title">{project.title || project.alt}</h2>
        {project.description && <p className="project-description">{project.description}</p>}
        {onInquire && (
          <button className="button button-lime" type="button" onClick={() => onInquire(project)}>
            {inquireLabel} <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        )}
        {many && (
          <div className="project-pager">
            <button className="icon-button" type="button" onClick={() => step(-1)} aria-label={'Previous ' + noun}><ArrowLeft size={20} aria-hidden="true" /></button>
            <span aria-live="polite">{index + 1} / {projects.length}</span>
            <button className="icon-button" type="button" onClick={() => step(1)} aria-label={'Next ' + noun}><ArrowRight size={20} aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </dialog>
  );
}
