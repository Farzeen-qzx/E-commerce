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
    <header className="bg-white shadow px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
        Admin Panel
      </h1>

      <div className="flex flex-wrap items-center gap-3 sm:gap-5">
        <span className="text-sm sm:text-base text-gray-600 break-all">
          {admin?.email}
        </span>

        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 sm:px-5 py-2 rounded-lg hover:bg-red-700"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default AdminHeader;
