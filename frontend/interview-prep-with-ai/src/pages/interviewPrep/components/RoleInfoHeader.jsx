import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";

export default function RoleInfoHeader({ role, topicsToFocus, experience, questions, description, lastUpdated }) {
  return (
    <header className="site-shell workspace-heading">
      <Link to="/dashboard" className="back-link"><LuArrowLeft aria-hidden="true" /> All sessions</Link>
      <h1 className="workspace-title">{role || "Interview practice"}</h1>
      {topicsToFocus && <p>{topicsToFocus}</p>}
      {description && <p>{description}</p>}
      <ul className="session-meta">
        {experience != null && <li>Experience: {experience} {Number(experience) === 1 ? "year" : "years"}</li>}
        {questions != null && <li>{questions} {questions === 1 ? "question" : "questions"}</li>}
        {lastUpdated && <li>Updated {lastUpdated}</li>}
      </ul>
    </header>
  );
}
