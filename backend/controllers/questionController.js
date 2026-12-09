const { isObjectIdOrHexString } = require("mongoose");
const Session = require("../models/Session");
const Question = require("../models/Question");

async function findOwnedQuestion(questionId, userId) {
  const question = await Question.findById(questionId);
  if (!question?.session) return null;
  const owner = await Session.exists({ _id: question.session, user: userId });
  return owner ? question : null;
}

// Add questions to a session owned by the authenticated user.
exports.addQuestionsToSession = async (req, res) => {
  try {
    const { sessionId, questions } = req.body;
    if (!isObjectIdOrHexString(sessionId) || !Array.isArray(questions)) {
      return res.status(400).json({ message: "Invalid input data" });
    }

    const session = await Session.findOne({ _id: sessionId, user: req.user._id });

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }
    const createdQuestions = await Question.insertMany(
      questions.map((q) => ({
        session: sessionId,
        question: q.question,
        answer: q.answer,
      }))
    );
    session.questions.push(...createdQuestions.map((q) => q._id));
    await session.save();
    res.status(201).json(createdQuestions);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// pin or unpin any question
exports.togglePinQuestion = async (req, res) => {
  try {
    if (!isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }
    const question = await findOwnedQuestion(req.params.id, req.user._id);

    if (!question) {
      return res
        .status(404)
        .json({ success: false, message: "Question not found" });
    }

    question.isPinned = !question.isPinned;
    await question.save();

    res.status(200).json({ success: true, question });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

//add notes in questions
exports.updateQuestionNote = async (req, res) => {
  try {
    const { note } = req.body;
    if (!isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }
    const question = await findOwnedQuestion(req.params.id, req.user._id);

    if (!question) {
      return res
        .status(404)
        .json({ success: false, message: "Question not found" });
    }

    question.note = note || "";
    await question.save();

    res.status(200).json({ success: true, question });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};
