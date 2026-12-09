import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { getInitials } from "../../utils/helper";
import { UserContext } from "../../context/userContext";

const ProfileInfoCard = () => {
  const { user, clearUser } = useContext(UserContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    clearUser();
    navigate("/");
  };

  return (
    user && (
      <div className="profile">
        {user.profileImageUrl
          ? <img src={user.profileImageUrl} alt="" className="profile-image" />
          : <span className="profile-image" aria-hidden="true">{getInitials(user.name || "")}</span>}
        <div className="min-w-0">
          <div className="profile-name">{user.name}</div>
          <button
            className="profile-logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    )
  );
};

export default ProfileInfoCard;
