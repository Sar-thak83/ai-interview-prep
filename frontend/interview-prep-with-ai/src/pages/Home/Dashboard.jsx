import { useEffect, useState } from "react";
import { LuPlus } from "react-icons/lu";
import toast from "react-hot-toast";
import Modal from "../../components/Modal";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { API_PATHS } from "../../utils/api";
import axiosInstance from "../../utils/axiosinstance";
import SummaryCard from "../../components/Cards/SummaryCard";
import CreateSessionForm from "./CreateSessionForm";
import DeleteAlertContent from "../../components/DeleteAlertContent";
import moment from "moment";

const Dashboard = () => {
  const navigate = useNavigate();

  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [sessionStatus, setSessionStatus] = useState("loading");

  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    open: false,
    data: null,
  });

  const fetchAllSessions = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.SESSION.GET_ALL);
      setSessions(response.data);
      setSessionStatus("ready");
    } catch (error) {
      setSessionStatus("error");
      console.error("Error fetching session data:", error);
    }
  };

  const deleteSession = async (sessionData) => {
    try {
      await axiosInstance.delete(API_PATHS.SESSION.DELETE(sessionData?._id));

      toast.success("Session Deleted Successfully");
      setOpenDeleteAlert({
        open: false,
        data: null,
      });
      fetchAllSessions();
    } catch (error) {
      console.error("Error deleting session data", error);
    }
  };

  useEffect(() => {
    fetchAllSessions();
  }, []);

  return (
    <DashboardLayout>
      <main className="site-shell workspace">
        <header className="workspace-heading dashboard-heading">
          <div>
            <h1 className="workspace-title">Practice sessions</h1>
            <p>Pick up a session or prepare for a new role.</p>
          </div>
          <button className="button" onClick={() => setOpenCreateModal(true)}>
            <LuPlus aria-hidden="true" /> New session
          </button>
        </header>
        {sessionStatus === "loading" && <p className="workspace-state" role="status">Loading sessions…</p>}
        {sessionStatus === "error" && <div className="workspace-state">
          <p role="alert">Couldn’t load your sessions.</p>
          <button className="button button--quiet" onClick={fetchAllSessions}>Try again</button>
        </div>}
        {sessionStatus === "ready" && sessions.length === 0 && (
          <div className="workspace-state">
            <h2>No practice sessions yet</h2>
            <p>Create a session to get questions tailored to your role.</p>
          </div>
        )}
        <div className="session-grid">
          {sessions?.map((data) => (
            <SummaryCard
              key={data?._id}
              role={data?.role || ""}
              topicsToFocus={data?.topicsToFocus || data?.topicsToFOcus || ""}
              experience={data?.experience ?? "-"}
              questions={data?.questions?.length ?? 0}
              description={data?.description || ""}
              lastUpdated={
                data?.updatedAt
                  ? moment(data.updatedAt).format("D MMM YYYY")
                  : ""
              }
              onSelect={() => navigate(`/interview-prep/${data?._id}`)}
              onDelete={() => setOpenDeleteAlert({ open: true, data })}
            />
          ))}
        </div>

      </main>
      <Modal
        isOpen={openCreateModal}
        onClose={() => {
          setOpenCreateModal(false);
        }}
        title="Create a session"
        hideHeader
      >
        <div>
          <CreateSessionForm />
        </div>
      </Modal>
      <Modal
        isOpen={openDeleteAlert?.open}
        onClose={() => {
          setOpenDeleteAlert({ open: false, data: null });
        }}
        title="Delete session"
      >
        <div className="form-panel">
          <DeleteAlertContent
            content="Are you sure you want to delete this session detail?"
            onDelete={() => deleteSession(openDeleteAlert.data)}
          />
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default Dashboard;
