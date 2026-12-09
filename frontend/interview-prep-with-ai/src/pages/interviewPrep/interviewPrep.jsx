import { useCallback, useState } from "react";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import moment from "moment";
import RoleInfoHeader from "./components/RoleInfoHeader";
import axiosInstance from "../../utils/axiosinstance";
import { API_PATHS } from "../../utils/api";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import QuestionCard from "../../components/Cards/QuestionCard";
import { LuCircleAlert, LuListCollapse } from "react-icons/lu";
import SpinnerLoader from "../../components/loader/SpinnerLoader";
import { toast } from "react-hot-toast";
import SkeletonLoader from "../../components/loader/SkeletonLoader";
import AIResponsePreview from "./components/AIResponsePreview";
import Drawer from "../../components/Drawer";

const AnimatedQuestion = motion.div;

const InterviewPrep = () => {
  const { sessionId } = useParams();
  const reduceMotion = useReducedMotion();

  const [sessionData, setSessionData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [openLeanMoreDrawer, setOpenLeanMoreDrawer] = useState(false);
  const [explanation, setExplanation] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isUpdateLoader, setIsUpdateLoader] = useState(false);

  const fetchSessionDetailsById = useCallback(async () => {
    try {
      const response = await axiosInstance.get(
        API_PATHS.SESSION.GET_ONE(sessionId)
      );

      if (response.data && response.data.session) {
        setSessionData(response.data.session);
      }
    } catch (error) {
      console.error("Error:", error);
    }
  }, [sessionId]);

  const generateConceptExplanation = async (question) => {
    try {
      setErrorMsg("");
      setExplanation(null);

      setIsLoading(true);
      setOpenLeanMoreDrawer(true);

      const response = await axiosInstance.post(
        API_PATHS.AI.GENERATE_EXPLANATION,
        {
          question,
        }
      );

      if (response.data) {
        setExplanation(response.data);
      }
    } catch (error) {
      setExplanation(null);
      setErrorMsg("Couldn’t generate the explanation. Try again.");
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const toggleQuestionPinStatus = async (questionId) => {
    try {
      const response = await axiosInstance.post(
        API_PATHS.QUESTION.PIN(questionId)
      );

      console.log(response);

      if (response.data && response.data.question) {
        // toast.success('Question Pinned Successfully')
        fetchSessionDetailsById();
      }
    } catch (error) {
      console.error("Error", error);
    }
  };
  const uploadMoreQuestions = async () => {
    try {
      setErrorMsg("");
      setIsUpdateLoader(true);

      // Call AI API to generate questions
      const aiResponse = await axiosInstance.post(
        API_PATHS.AI.GENERATE_QUESTIONS,
        {
          role: sessionData?.role,
          experience: sessionData?.experience,
          topicsToFocus: sessionData?.topicsToFocus,
          numberOfQuestions: 10,
        }
      );
      const generatedQuestions = aiResponse.data;

      const response = await axiosInstance.post(
        API_PATHS.QUESTION.ADD_TO_SESSION,
        {
          sessionId,
          questions: generatedQuestions,
        }
      );

      if (response.data) {
        toast.success("Added More Q&A!!");
        fetchSessionDetailsById();
      }
    } catch (error) {
      if (error.response && error.response.data.message) {
        setErrorMsg(error.response.data.message);
      } else {
        setErrorMsg("Couldn’t load more questions. Try again.");
      }
    } finally {
      setIsUpdateLoader(false);
    }
  };
  useEffect(() => {
    if (sessionId) {
      fetchSessionDetailsById();
    }
  }, [sessionId, fetchSessionDetailsById]);

  return (
    <DashboardLayout>
      <RoleInfoHeader
        role={sessionData?.role || ""}
        topicsToFocus={sessionData?.topicsToFocus || ""}
        experience={sessionData?.experience ?? "—"}
        questions={sessionData?.questions?.length ?? 0}
        description={sessionData?.description || ""}
        lastUpdated={
          sessionData?.updatedAt
            ? moment(sessionData.updatedAt).format("Do MMM YYYY")
            : ""
        }
      />
      <main className="site-shell questions-workspace">
        <h2 className="question-section-title">Interview Q&A</h2>

        {errorMsg && !openLeanMoreDrawer && <p role="alert" className="form-error">{errorMsg}</p>}
        <div className="question-grid">
          <div
            className={openLeanMoreDrawer ? "question-list question-list--narrow" : "question-list"}
          >
            <AnimatePresence>
              {sessionData?.questions?.map((data, index) => {
                return (
                  <AnimatedQuestion
                    key={data._id || index}
                    initial={false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0 }}
                    transition={{
                      duration: 0.4,
                      type: "spring",
                      stiffness: 100,

                      damping: 15,
                    }}
                    layout={!reduceMotion}
                    layoutId={reduceMotion ? undefined : `question-${data._id || index}`}
                  >
                    <>
                      <QuestionCard
                        question={data?.question}
                        answer={data?.answer}
                        onLearnMore={() =>
                          generateConceptExplanation(data.question)
                        }
                        isPinned={data?.isPinned}
                        onTogglePin={() => toggleQuestionPinStatus(data._id)}
                      />
                      {!isLoading &&
                        sessionData?.questions?.length === index + 1 && (
                          <div className="flex items-center justify-center mt-5">
                            <button
                              className="button"
                              disabled={isLoading || isUpdateLoader}
                              onClick={uploadMoreQuestions}
                            >
                              {isUpdateLoader ? (
                                <SpinnerLoader />
                              ) : (
                                <LuListCollapse className="text-lg" />
                              )}
                              Load More
                            </button>
                          </div>
                        )}
                    </>
                  </AnimatedQuestion>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
        <div>
          <Drawer
            isOpen={openLeanMoreDrawer}
            onClose={() => setOpenLeanMoreDrawer(false)}
            title={explanation?.title || "Concept explanation"}
          >
            {errorMsg && (
              <p role="alert" className="form-error">
                <LuCircleAlert className="mt-1" /> {errorMsg}
              </p>
            )}
            {isLoading && <SkeletonLoader />}
            {!isLoading && explanation && (
              <AIResponsePreview content={explanation?.explanation} />
            )}
          </Drawer>
        </div>
      </main>
    </DashboardLayout>
  );
};

export default InterviewPrep;
