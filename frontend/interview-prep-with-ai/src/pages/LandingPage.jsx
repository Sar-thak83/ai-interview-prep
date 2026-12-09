import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuArrowDown, LuArrowRight, LuAudioLines, LuLayers, LuPin, LuScanLine, LuSparkles, LuSquareLibrary } from "react-icons/lu";
import Login from "./Auth/Login";
import SignUp from "./Auth/SignUp";
import Modal from "../components/Modal";
import ProfileInfoCard from "../components/Cards/ProfileInfoCard";
import { UserContext } from "../context/userContext";
import { APP_FEATURES } from "../utils/data";

const featureIcons = [LuScanLine, LuLayers, LuPin, LuSparkles, LuSquareLibrary];

function PracticePreview() {
  const stage = useRef(null);
  const frame = useRef(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const [expanded, setExpanded] = useState(false);

  function tilt(event) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const { left, top, width, height } = stage.current.getBoundingClientRect();
      stage.current.style.setProperty("--tilt-x", `${(0.5 - (clientY - top) / height) * 17}deg`);
      stage.current.style.setProperty("--tilt-y", `${((clientX - left) / width - 0.5) * 22}deg`);
    });
  }

  function resetTilt() {
    cancelAnimationFrame(frame.current);
    stage.current.style.removeProperty("--tilt-x");
    stage.current.style.removeProperty("--tilt-y");
  }

  return (
    <section ref={stage} className="preview-stage" aria-label="Interactive practice preview"
      onPointerMove={tilt} onPointerLeave={resetTilt} onPointerCancel={resetTilt}>
      <div className="preview-stack" data-expanded={expanded}>
        <div className="preview-sheet preview-sheet--back" aria-hidden="true" />
        <div className="preview-sheet preview-sheet--middle" aria-hidden="true" />
        <div className="preview-sheet preview-sheet--front">
          <div className="preview-label"><LuAudioLines aria-hidden="true" /> Practice preview</div>
          <p className="preview-topic">Frontend engineering</p>
          <h2>How do you make a slow page feel faster?</h2>
          <button className="preview-action" aria-expanded={expanded} aria-controls="sample-answer"
            onClick={() => setExpanded(!expanded)}>
            {expanded ? "Hide sample answer" : "Reveal sample answer"}
            <LuArrowDown aria-hidden="true" />
          </button>
          <div className="answer-reveal" data-open={expanded} id="sample-answer" inert={!expanded}>
            <div>
              <p>Measure what slows the page down first. Prioritize visible content, defer nonessential work, and reserve space for images to prevent layout shifts.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const [openAuthModal, setOpenAuthModal] = useState(false);
  const [currentPage, setCurrentPage] = useState("login");

  function handleCTA() {
    if (user) navigate("/dashboard");
    else setOpenAuthModal(true);
  }

  return (
    <>
      <header className="site-header">
        <div className="site-shell header-inner">
          <a href="/" className="wordmark"><span className="brand-mark"><LuAudioLines aria-hidden="true" /></span>Interview Prep AI</a>
          {user ? <ProfileInfoCard /> : (
            <button className="button button--quiet" onClick={() => setOpenAuthModal(true)}>Log in / Sign up</button>
          )}
        </div>
      </header>
      <main className="site-shell">
        <section className="landing-hero">
          <div className="hero-copy">
            <p className="eyebrow">AI interview practice</p>
            <h1>Practice for <span>your next role.</span></h1>
            <p className="hero-description">Work through interview questions tailored to your role and experience. Reveal answers when you’re ready and go deeper on the topics that matter.</p>
            <button className="button button--hero" onClick={handleCTA}>
              {user ? "Open workspace" : "Start practicing"} <LuArrowRight aria-hidden="true" />
            </button>
          </div>
          <PracticePreview />
        </section>
        <section className="features" aria-labelledby="features-heading">
          <h2 id="features-heading">Make each practice session count.</h2>
          <ul className="feature-list">
            {APP_FEATURES.map(({ id, title, description }, index) => {
              const Icon = featureIcons[index];
              return (
                <li key={id}>
                  <Icon aria-hidden="true" />
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
      <footer className="site-shell site-footer">
        <span>© {new Date().getFullYear()} Interview Prep AI</span>
        <a href="https://github.com/Sar-thak83">Developer profile</a>
      </footer>
      <Modal isOpen={openAuthModal} onClose={() => {
        setOpenAuthModal(false);
        setCurrentPage("login");
      }} title={currentPage === "login" ? "Log in" : "Create an account"} hideHeader>
        {currentPage === "login" ? <Login setCurrentPage={setCurrentPage} /> : <SignUp setCurrentPage={setCurrentPage} />}
      </Modal>
    </>
  );
}
