import { useId, useState } from "react";
import AIResponsePreview from "../../pages/interviewPrep/components/AIResponsePreview";
import { LuChevronDown, LuPin, LuPinOff, LuSparkles } from "react-icons/lu";

export default function QuestionCard({ question, answer, onLearnMore, isPinned, onTogglePin, pinPending }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const answerId = useId();

  return (
    <article className="question-card">
      <div className="question-row">
        <h3>
          <button className="question-toggle" aria-expanded={isExpanded} aria-controls={answerId}
            onClick={() => { setHasOpened(true); setIsExpanded(!isExpanded); }}>
            <LuChevronDown aria-hidden="true" />{question}
          </button>
        </h3>
        <div className="question-actions">
          <button className="icon-button" aria-label={isPinned ? "Unpin question" : "Pin question"} aria-pressed={Boolean(isPinned)} disabled={pinPending} onClick={onTogglePin}>
            {isPinned ? <LuPinOff aria-hidden="true" /> : <LuPin aria-hidden="true" />}
          </button>
          <button className="icon-button learn-button" onClick={() => {
            setHasOpened(true);
            setIsExpanded(true);
            onLearnMore();
          }}>
            <LuSparkles aria-hidden="true" /> Learn more
          </button>
        </div>
      </div>
      <div className="answer-reveal" data-open={isExpanded} id={answerId} inert={!isExpanded}>
        <div><div className="question-answer">{hasOpened && <AIResponsePreview content={answer} />}</div></div>
      </div>
    </article>
  );
}
