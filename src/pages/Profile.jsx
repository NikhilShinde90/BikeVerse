/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState, useCallback } from "react";
import { FiUser, FiMail, FiPhone, FiMapPin, FiEdit2 } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../services/api";
import "../styles/Profile.css";

const Profile = () => {
  const storedUserStr = localStorage.getItem("user");
  const loggedUser = storedUserStr ? JSON.parse(storedUserStr) : null;

  const [profile, setProfile] = useState(() => ({
    name: loggedUser?.name || loggedUser?.displayName || "User",
    email: loggedUser?.email || "",
    phone: loggedUser?.phone || "",
    address: loggedUser?.address || localStorage.getItem("address") || "",
    role: loggedUser?.role || "USER",
  }));

  const [editing, setEditing] = useState(false);

  const loadProfile = useCallback(async (userEmail) => {
    if (!userEmail) return;
    try {
      const res = await api.get(`/users/profile/${userEmail}`);
      setProfile(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Unable to load profile");
    }
  }, []);

  useEffect(() => {
    if (loggedUser?.email) {
      loadProfile(loggedUser.email);
    }
  }, [loggedUser?.email, loadProfile]);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const saveProfile = async () => {
    try {
      await api.put("/users/profile", profile);

      localStorage.setItem("user", JSON.stringify(profile));

      toast.success("Profile updated successfully");

      setEditing(false);

      window.dispatchEvent(new Event("userChanged"));
    } catch (err) {
      console.error(err);
      toast.error("Unable to update profile");
    }
  };

  return (
    <div className="profile-page">

      <div className="profile-card">

        <div className="profile-header">

          <div className="profile-avatar">
            {profile.name
              ? profile.name.charAt(0).toUpperCase()
              : <FiUser />}
          </div>

          <div>

            <h2>{profile.name}</h2>

            <span className="role-badge">
              {profile.role}
            </span>

          </div>

          <button
            className="edit-btn"
            onClick={() => setEditing(!editing)}
          >
            <FiEdit2 />
            {editing ? " Cancel" : " Edit"}
          </button>

        </div>

        <div className="profile-body">

          <div className="profile-field">

            <label>
              <FiUser />
              Full Name
            </label>

            <input
              type="text"
              name="name"
              value={profile.name}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="profile-field">

            <label>
              <FiMail />
              Email
            </label>

            <input
              type="email"
              value={profile.email}
              disabled
            />

          </div>

          <div className="profile-field">

            <label>
              <FiPhone />
              Phone
            </label>

            <input
              type="text"
              name="phone"
              value={profile.phone || ""}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="profile-field">

            <label>
              <FiMapPin />
              Address
            </label>

            <textarea
              rows="4"
              name="address"
              value={profile.address || ""}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          {editing && (

            <button
              className="save-btn"
              onClick={saveProfile}
            >
              Save Changes
            </button>

          )}

        </div>

      </div>

    </div>
  );
};

export default Profile;