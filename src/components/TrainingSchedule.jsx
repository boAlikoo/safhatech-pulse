import { useState } from 'react';
import { Clock3 } from 'lucide-react';
import { dayNames, formatRange, formatTime, getLocalParts, sessionInterval, weekOrder, weeklyHours } from '../utils/openingHours.js';
import { classMinutes } from '../utils/classes.js';

export function Status({ status, compact = false }) {
  return (
    <span className="opening-status">
      <span className={status.isOpen ? 'status-dot is-open' : 'status-dot'} aria-hidden="true" />
      {status.isOpen ? (compact ? 'Open now' : 'Open until ' + formatTime(status.closes)) : 'Closed now'}
    </span>
  );
}

// The master's weekly schedule, shown as a class timetable: weekly hours, a day strip with
// the number of classes each day, and that day's classes on a timeline. The class running
// now is highlighted and finished classes are dimmed. Times are in the gym's time zone.
export default function TrainingSchedule({ schedule, status, timezone, now, label, title = 'Class schedule' }) {
  const [selectedDay, setSelectedDay] = useState(null);
  const day = selectedDay ?? status.today;
  const hours = schedule[day];
  const carryover = day === status.today && status.day !== day && status.session;
  const local = getLocalParts(now, timezone);
  const minute = Number(local.hour) * 60 + Number(local.minute);

  return (
    <section id="schedule" className="section schedule-section" aria-labelledby="schedule-title">
      <div className="shell schedule-grid">
        <div className="schedule-intro reveal">
          {label}
          <h2 id="schedule-title">{title}</h2>
          <p className="schedule-lead">The gym floor is open all day. Coached classes run in the studio; pick a day to see them. Times are local club time ({timezone}).</p>
          <p className="schedule-status"><Status status={status} /></p>
          <dl className="weekly-hours" aria-label="Opening hours">
            {weeklyHours(schedule).map((group) => (
              <div key={group.id}><dt>{group.label}</dt><dd>{group.text}</dd></div>
            ))}
          </dl>
        </div>

        <div className="schedule-board reveal">
          <div className="day-strip" role="group" aria-label="Choose a day">
            {weekOrder.map((index) => {
              const count = schedule[index]?.sessions?.length ?? 0;
              return (
                <button key={index} type="button" aria-pressed={day === index}
                  aria-label={dayNames[index] + (index === status.today ? ', today' : '') + ', ' + (schedule[index] ? count + (count === 1 ? ' class' : ' classes') : 'closed')}
                  onClick={() => setSelectedDay(index)}>
                  <span className="day-name">{dayNames[index].slice(0, 3)}</span>
                  <span className="day-count" aria-hidden="true">{schedule[index] ? count : '–'}</span>
                  {index === status.today && <span className="today-dot" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className="day-heading" aria-live="polite">
            <h3>{dayNames[day]}{day === status.today && <span className="today-label">Today</span>}</h3>
            <p><Clock3 size={15} aria-hidden="true" /> {hours ? 'Gym floor ' + formatRange(hours.opens, hours.closes) : 'Closed all day'}</p>
          </div>

          <ol className="class-list" key={day}>
            {carryover && (
              <li className="class-row is-active" style={{ '--i': 0 }}>
                <span className="class-time"><strong>{formatTime(carryover.start)}</strong>{formatTime(carryover.end)}</span>
                <div className="class-copy"><h4>{carryover.name} <span className="live-label">On now</span></h4><p>Continues from {dayNames[status.day]}.</p></div>
              </li>
            )}
            {!hours ? (
              <li className="class-row is-empty"><div className="class-copy"><h4>No classes</h4><p>The club is closed on {dayNames[day]}.</p></div></li>
            ) : !hours.sessions?.length ? (
              <li className="class-row is-empty"><div className="class-copy"><h4>Open gym only</h4><p>No coached classes, but the floor is open {formatRange(hours.opens, hours.closes)}.</p></div></li>
            ) : hours.sessions.map((session, index) => {
              const active = status.day === day && status.session?.id === session.id;
              const past = !active && day === status.today && sessionInterval(session, hours).until <= minute;
              return (
                <li key={session.id} className={'class-row' + (active ? ' is-active' : '') + (past ? ' is-past' : '')} style={{ '--i': index }}>
                  <span className="class-time"><strong>{formatTime(session.start)}</strong>{formatTime(session.end)}</span>
                  <div className="class-copy">
                    <h4>{session.name} {active && <span className="live-label">On now</span>}</h4>
                    {session.description && <p>{session.description}</p>}
                  </div>
                  <span className="class-length">{classMinutes(session, hours)} min</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
