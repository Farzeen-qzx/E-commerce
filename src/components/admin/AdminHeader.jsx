import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { adminLogout } from "../../features/adminAuth/adminAuthSlice";

function AdminHeader() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const admin = useSelector(function (state) {
    return state.adminAuth.admin;
  });

  function handleLogout() {
    dispatch(adminLogout());

    navigate("/login", {
      replace: true,
    });
  }

  return (
    <header className="bg-white shadow px-3 sm:px-6 lg:px-8 py-4 flex flex-wrap justify-between items-center gap-3 min-w-0">
      <h1 className="text-lg sm:text-2xl font-bold text-gray-800">
        Admin Panel
      </h1>

      <div className="flex flex-wrap items-center gap-2 sm:gap-5 min-w-0">
        <span className="text-xs sm:text-base text-gray-600 break-all">
          {admin?.email}
        </span>

        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-3 sm:px-5 py-2 rounded-lg hover:bg-red-700 text-sm sm:text-base shrink-0"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default AdminHeader;
