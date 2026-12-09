import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import moment from "moment";
import RoleInfoHeader from "./components/RoleInfoHeader";
import axiosInstance from "../../utils/axiosinstance";
import { API_PATHS } from "../../utils/api";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import QuestionCard from "../../components/Cards/QuestionCard";
import { LuListCollapse } from "react-icons/lu";
import SpinnerLoader from "../../components/loader/SpinnerLoader";
import { toast } from "react-hot-toast";
import SkeletonLoader from "../../components/loader/SkeletonLoader";
import AIResponsePreview from "./components/AIResponsePreview";
import Drawer from "../../components/Drawer";

function orderQuestions(questions) {
  return [...questions].sort((a, b) =>
    Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)) ||
    (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0)
  );
}

function PracticeSession({ sessionId }) {
  const [session, setSession] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [questionError, setQuestionError] = useState("");
  const [explanation, setExplanation] = useState(null);
  const [adding, setAdding] = useState(false);
  const [pendingPins, setPendingPins] = useState(new Set());
  const explanationRequest = useRef(null);
  const explanationCache = useRef(new Map());

  useEffect(() => {
    const request = new AbortController();
    axiosInstance.get(API_PATHS.SESSION.GET_ONE(sessionId), { signal: request.signal })
      .then(({ data }) => {
        if (!request.signal.aborted) {
          if (data?.session) setSession(data.session);
          else setLoadError(true);
        }
      })
      .catch(() => {
        if (!request.signal.aborted) setLoadError(true);
      });
    return () => request.abort();
  }, [sessionId, loadAttempt]);

  useEffect(() => () => explanationRequest.current?.abort(), []);

  async function explain(question) {
    if (explanation?.question === question && explanation.loading && !explanation.closed) return;
    explanationRequest.current?.abort();
    const cached = explanationCache.current.get(question);
    if (cached) {
      setExplanation({ question, data: cached });
      return;
    }

    const request = new AbortController();
    explanationRequest.current = request;
    setExplanation({ question, loading: true });
    try {
      const { data } = await axiosInstance.post(
        API_PATHS.AI.GENERATE_EXPLANATION, { question }, { signal: request.signal }
      );
      if (!request.signal.aborted) {
        if (!data?.explanation) throw new Error("Missing explanation");
        explanationCache.current.set(question, data);
        setExplanation({ question, data });
      }
    } catch {
      if (!request.signal.aborted) setExplanation({ question, error: true });
    }
  }

  function closeExplanation() {
    explanationRequest.current?.abort();
    setExplanation((current) => current && { ...current, closed: true });
  }

  async function togglePin(questionId) {
    setPendingPins((current) => new Set(current).add(questionId));
    try {
      const { data } = await axiosInstance.post(API_PATHS.QUESTION.PIN(questionId));
      if (!data?.question) throw new Error("Missing updated question");
      setSession((current) => ({
        ...current,
        questions: orderQuestions(current.questions.map((question) =>
          question._id === questionId ? { ...question, ...data.question } : question
        )),
      }));
    } catch {
      toast.error("Couldn’t update the pin. Try again.");
    } finally {
      setPendingPins((current) => new Set([...current].filter((id) => id !== questionId)));
    }
  }

  async function loadMore() {
    setQuestionError("");
    setAdding(true);
    try {
      const { data: questions } = await axiosInstance.post(API_PATHS.AI.GENERATE_QUESTIONS, {
        role: session.role,
        experience: Number(session.experience) < 0 ? "0" : session.experience,
        topicsToFocus: session.topicsToFocus,
        numberOfQuestions: 10,
      });
      const { data } = await axiosInstance.post(API_PATHS.QUESTION.ADD_TO_SESSION, { sessionId, questions });
      if (Array.isArray(data)) {
        setSession((current) => ({
          ...current,
          questions: orderQuestions([...current.questions, ...data]),
        }));
      } else {
        const { data: updated } = await axiosInstance.get(API_PATHS.SESSION.GET_ONE(sessionId));
        setSession(updated.session);
      }
      toast.success("Questions added");
    } catch (error) {
      setQuestionError(error.response?.data?.message || "Couldn’t load more questions. Try again.");
    } finally {
      setAdding(false);
    }
  }

  const explanationOpen = Boolean(explanation && !explanation.closed);

  return (
    <DashboardLayout>
      <RoleInfoHeader
        role={session?.role}
        topicsToFocus={session?.topicsToFocus}
        experience={session?.experience}
        questions={session?.questions?.length}
        description={session?.description}
        lastUpdated={session?.updatedAt ? moment(session.updatedAt).format("D MMM YYYY") : ""}
      />
      <main className="site-shell questions-workspace" data-explanation-open={explanationOpen}>
        <div className="question-list">
          <h2 className="question-section-title">Interview Q&A</h2>
          {!session && !loadError && <p className="workspace-state" role="status">Loading questions…</p>}
          {loadError && <div className="workspace-state">
            <p role="alert">Couldn’t load this session.</p>
            <button className="button button--quiet" onClick={() => {
              setLoadError(false);
              setLoadAttempt((attempt) => attempt + 1);
            }}>Try again</button>
          </div>}
          {session?.questions?.map((item) => (
            <QuestionCard key={item._id}
              question={item.question}
              answer={item.answer}
              isPinned={item.isPinned}
              pinPending={pendingPins.has(item._id)}
              onLearnMore={() => explain(item.question)}
              onTogglePin={() => togglePin(item._id)}
            />
          ))}
          {session && <div className="question-footer">
            {questionError && <p role="alert" className="form-error">{questionError}</p>}
            <button className="button" disabled={adding} onClick={loadMore}>
              {adding ? <SpinnerLoader /> : <LuListCollapse aria-hidden="true" />}
              {adding ? "Generating questions…" : "Load more questions"}
            </button>
          </div>}
        </div>
        <Drawer
          isOpen={explanationOpen}
          onClose={closeExplanation}
          title={explanation?.data?.title || "Concept explanation"}
        >
          {explanation?.loading && <SkeletonLoader />}
          {explanation?.error && <>
            <p role="alert" className="form-error">Couldn’t generate the explanation.</p>
            <button className="button button--quiet" onClick={() => explain(explanation.question)}>Try again</button>
          </>}
          {explanation?.data && <div className="concept-response"><AIResponsePreview content={explanation.data.explanation} /></div>}
        </Drawer>
      </main>
    </DashboardLayout>
  );
}

export default function InterviewPrep() {
  const { sessionId } = useParams();
  return <PracticeSession key={sessionId} sessionId={sessionId} />;
}
