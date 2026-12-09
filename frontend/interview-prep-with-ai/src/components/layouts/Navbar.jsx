import ProfileInfoCard from "../Cards/ProfileInfoCard";
import { Link } from "react-router-dom";
import { LuAudioLines } from "react-icons/lu";

export default function Navbar() {
  return (
    <header className="site-header workspace-nav">
      <div className="site-shell header-inner">
        <Link to="/dashboard" className="wordmark">
          <span className="brand-mark"><LuAudioLines aria-hidden="true" /></span>Interview Prep AI
        </Link>
        <ProfileInfoCard />
      </div>
    </header>
  );
}
