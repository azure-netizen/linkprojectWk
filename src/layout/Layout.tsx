import { Outlet, Link } from "react-router-dom";

function Layout() {
  return (
    <>
      <nav style={{ display: "flex", gap: "20px" }}>
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
      </nav>

      <Outlet />
    </>
  );
}

export default Layout;
