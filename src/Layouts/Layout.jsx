import { Outlet } from "react-router";
import Header from "../components/Header";

const Layout = () => {
  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col">
      <Header />
      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
