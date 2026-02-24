import { Routes, Route } from "react-router-dom";
import "./App.css";
import Navbar from "./components/Navbar";
import NavbarHome from "./components/NavbarHome";
import { ContentLoginPage } from "./pages/ContentLoginPage";

function App() {
  return (
    <>
      <Routes>
        {/* Route for "/" path */}
        <Route
          path="/"
          element={
            <>
              <NavbarHome />
              <ContentLoginPage />
            </>
          }
        />

        {/* Route for all other paths */}
        <Route
          path="/*"
          element={
            <>
              <Navbar />
            </>
          }
        />
      </Routes>
    </>
  );
}

export default App;