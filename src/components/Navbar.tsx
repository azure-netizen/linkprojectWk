import { useEffect, useState } from "react";
import { useTranslation } from "../hooks/useTranslation";
import avatar from "../assets/user_img.png";
import us from "../assets/flag-us.png";
import inflag from "../assets/flag-tm.png";
import litteralogo from "../assets/logo_pra1.png";

export function Navbar() {
  const { language, setLanguage, translations } = useTranslation();
  const [username, setUsername] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isLangOpen, setIsLangOpen] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("userData");

    if (storedUser) {
      const user = JSON.parse(storedUser);
      setUsername(user.username);
      setProfileImage(user.photopath || avatar);
    }
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const firstLetter = username.charAt(0).toUpperCase();

  return (
    <nav className="navbar">
      <div className="navbar-left">
        {profileImage ? (
          <img src={profileImage || litteralogo} alt="Profile" className="profile-img" />
        ) : (
          <div className="profile-placeholder">{firstLetter}</div>
        )}
        <span className="username">{username}</span>
      </div>

      <div className="navbar-right">
      <div className="lang-wrapper">
        <div
          className="lang-selected"
          onClick={() => setIsLangOpen(!isLangOpen)}
        >
          <img
            src={language === "en" ? us : inflag}
            alt="flag"
            className="flag-icon"
          />
          <span>{language === "en" ? "En" : "Hi"}</span>
          <span className="arrow">▼</span>
        </div>

        {isLangOpen && (
          <div className="lang-dropdown">
            <div onClick={() => { setLanguage("en"); setIsLangOpen(false); }}>
              <img src={us} className="flag-icon" />
              En
            </div>
            <div onClick={() => { setLanguage("hi"); setIsLangOpen(false); }}>
              <img src={inflag} className="flag-icon" />
              Hi
            </div>
          </div>
        )}
      </div>

      <button onClick={handleLogout} className="logout-btn">
        {translations.logout || "Logout"}
      </button>
    </div>
    </nav>
  );
}

export default Navbar;