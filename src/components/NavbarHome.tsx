
import { useState } from "react";
import { useTranslation } from "../hooks/useTranslation";
import logo1 from "../assets/logo2.webp";
import logo2 from "../assets/logo1.webp";
import englishIcon from "../assets/flag-us.png"; // Replace with the actual path to the English icon
import hindiIcon from "../assets/flag-tm.png"; // Replace with the actual path to the Hindi icon

const NavbarHome = () => {
    const [isLangOpen, setIsLangOpen] = useState(false);
    const { language, setLanguage, translations} = useTranslation();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Left Section: Logos */}
        <div className="navbar-left">
          <img src={logo1} alt="Logo 1" className="navbar-logo" />
          <img src={logo2} alt="Logo 2" className="navbar-logo" />
        </div>

        {/* Center Section: Text */}
        <div className="navbar-center">
        <span className="navbar-text">
            {translations["navbar_title"] || "MPBOU from where the knowledge sprouts"}
        </span>
        </div>

        {/* Right Section: Language Dropdown */}
        <div className="lang-wrapper">
        <div
          className="lang-selected"
          onClick={() => setIsLangOpen(!isLangOpen)}
        >
          <img
            src={
                language === "en" ? englishIcon : hindiIcon
            }
            alt="flag"
            className="flag-icon"
          />
          <span>{language === "en" ? "En" : "Hi"}</span>
          <span className="arrow">▼</span>
        </div>

        {isLangOpen && (
          <div className="lang-dropdown">
            <div onClick={() => { setLanguage("en"); setIsLangOpen(false); }}>
              <img src={englishIcon} className="flag-icon" />
              En
            </div>
            <div onClick={() => { setLanguage("hi"); setIsLangOpen(false); }}>
              <img src={hindiIcon} className="flag-icon" />
              Hi
            </div>
          </div>
        )}
      </div>
      </div>
    </nav>
  );
};

export default NavbarHome;