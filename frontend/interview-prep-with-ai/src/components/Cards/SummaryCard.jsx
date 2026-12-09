import { LuArrowUpRight, LuTrash2 } from "react-icons/lu";
import { getInitials } from "../../utils/helper";

export default function SummaryCard({ role, topicsToFocus, experience, questions, description, lastUpdated, onSelect, onDelete }) {
  return (
    <article className="session-card">
      <div className="session-card-top">
        <span className="session-initials" aria-hidden="true">{getInitials(role)}</span>
        <button className="icon-button delete-button" onClick={onDelete} aria-label={`Delete ${role} session`}>
          <LuTrash2 aria-hidden="true" />
        </button>
      </div>
      <h2><button className="session-link" onClick={onSelect}>{role}<LuArrowUpRight aria-hidden="true" /></button></h2>
      {topicsToFocus && <p>{topicsToFocus}</p>}
      {description && <p>{description}</p>}
      <ul className="session-meta">
        <li>{experience} {Number(experience) === 1 ? "year" : "years"}</li>
        <li>{questions} questions</li>
        {lastUpdated && <li>Updated {lastUpdated}</li>}
      </ul>
    </article>
  );
}
