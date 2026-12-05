import { NavLink } from "react-router-dom";

function AdminSidebar() {
  function getLinkStyle({ isActive }) {
    return isActive
      ? "block w-full px-2 lg:px-5 py-3 rounded-lg bg-green-800 text-white font-semibold text-center lg:text-left text-sm lg:text-base"
      : "block w-full px-2 lg:px-5 py-3 rounded-lg text-gray-300 hover:bg-green-800 hover:text-white text-center lg:text-left text-sm lg:text-base";
  }

  return (
    <aside className="w-20 sm:w-24 lg:w-64 min-h-screen shrink-0 bg-gray-900 text-white p-2 lg:p-5">
      <h2 className="text-lg lg:text-2xl font-bold mb-6 lg:mb-10 text-center lg:text-left">
        <span className="lg:hidden">TN</span>
        <span className="hidden lg:inline">TrailNest</span>
      </h2>

      <nav className="flex flex-col gap-2">
        <NavLink to="/admin/dashboard" end className={getLinkStyle}>
          <span className="lg:hidden">Home</span>
          <span className="hidden lg:inline">Dashboard</span>
        </NavLink>

        <NavLink to="/admin/products" className={getLinkStyle}>
          Products
        </NavLink>

        <NavLink to="/admin/users" className={getLinkStyle}>
          Users
        </NavLink>

        <NavLink to="/admin/orders" className={getLinkStyle}>
          Orders
        </NavLink>

        <NavLink to="/admin/trash" className={getLinkStyle}>
          Trash
        </NavLink>
      </nav>
    </aside>
  );
}

export default AdminSidebar;
