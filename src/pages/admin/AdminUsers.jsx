import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getAdminUsers,
  updateUserStatus,
} from "../../services/adminUserService";

import { getAdminOrders } from "../../api/orderApi";

function AdminUsers() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [view, setView] = useState(null);

  const usersPerPage = 5;

  // Fetch Users
  const { data, isPending, isError } = useQuery({
    queryKey: ["adminUsers"],
    queryFn: getAdminUsers,
  });

  // Fetch Orders
  const {
    data: ordersData,
    isPending: ordersPending,
    isError: ordersError,
  } = useQuery({
    queryKey: ["adminOrders"],
    queryFn: getAdminOrders,
    enabled: !!view,
  });

  // Block / Unblock Mutation
  const statusMutation = useMutation({
    mutationFn: updateUserStatus,

    onSuccess: function () {
      queryClient.invalidateQueries({
        queryKey: ["adminUsers"],
      });
    },
  });

  // Handle Search
  function handleSearch(event) {
    setSearch(event.target.value);
    setCurrentPage(1);
  }

  // Handle Block / Unblock
  function handleStatus(item) {
    statusMutation.mutate({
      id: item.id,
      isBlocked: !item.isBlocked,
    });
  }

  // Loading State
  if (isPending) {
    return <p className="p-8">Loading users...</p>;
  }

  // Error State
  if (isError) {
    return <p className="p-8 text-red-600">Failed to load users.</p>;
  }

  // Users Data
  const users = data.data || [];

  // Get Latest Selected User
  const selectedUser = view
    ? users.find(function (item) {
        return String(item.id) === String(view.id);
      }) || view
    : null;

  // Orders Data
  const orders = Array.isArray(ordersData)
    ? ordersData
    : ordersData?.data || [];

  // Filter Orders Based on User ID
  const userOrders = selectedUser
    ? orders.filter(function (order) {
        return String(order.userId) === String(selectedUser.id);
      })
    : [];

  // Search Filter
  const filteredUsers = users.filter(function (item) {
    const name = item.fullName || item.name || "";
    const email = item.email || "";

    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase())
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const validCurrentPage =
    totalPages > 0 ? Math.min(currentPage, totalPages) : 1;

  const lastIndex = validCurrentPage * usersPerPage;
  const firstIndex = lastIndex - usersPerPage;

  const currentUsers = filteredUsers.slice(firstIndex, lastIndex);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="min-w-0">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold">Manage Users</h1>

          <p className="text-gray-500 mt-2">
            View and manage registered users.
          </p>
        </div>

        {/* Search */}
        <div className="bg-white p-4 sm:p-5 rounded-xl shadow mb-6">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={handleSearch}
            className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-green-700"
          />
        </div>

        {/* Mutation Error */}
        {statusMutation.isError && (
          <p className="text-red-600 mb-4">
            Failed to update user status. Please try again.
          </p>
        )}

        {/* Users Table */}
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
                <th className="p-4">View</th>
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center p-12">
                    No Users Available
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center p-12">
                    No Users Found
                  </td>
                </tr>
              ) : (
                currentUsers.map(function (item) {
                  return (
                    <tr key={item.id} className="border-t">
                      <td className="p-4">{item.id}</td>

                      <td className="p-4 font-medium">
                        {item.fullName || item.name || "N/A"}
                      </td>

                      <td className="p-4 break-all">{item.email || "N/A"}</td>

                      <td className="p-4">
                        {item.isBlocked ? (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">
                            Blocked
                          </span>
                        ) : (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                            Active
                          </span>
                        )}
                      </td>

                      {/* Block / Unblock */}
                      <td className="p-4">
                        <button
                          onClick={function () {
                            handleStatus(item);
                          }}
                          disabled={statusMutation.isPending}
                          className={`px-4 py-2 rounded-lg text-white disabled:opacity-50 ${
                            item.isBlocked ? "bg-green-700" : "bg-red-600"
                          }`}
                        >
                          {statusMutation.isPending
                            ? "Updating..."
                            : item.isBlocked
                              ? "Unblock"
                              : "Block"}
                        </button>
                      </td>

                      {/* View Button */}
                      <td className="p-4">
                        <button
                          onClick={function () {
                            setView(item);
                          }}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* User Details Popup Modal */}
        {selectedUser && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={function () {
              setView(null);
            }}
          >
            <div
              className="bg-white w-full max-w-2xl rounded-xl shadow-xl p-6 max-h-[85vh] overflow-y-auto"
              onClick={function (event) {
                event.stopPropagation();
              }}
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">User Details</h2>

                <button
                  onClick={function () {
                    setView(null);
                  }}
                  className="text-gray-500 hover:text-red-600 text-3xl"
                >
                  &times;
                </button>
              </div>

              {/* Personal Information */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-3">
                <h3 className="font-bold text-lg mb-3">Personal Information</h3>

                <p>
                  <strong>Name:</strong>{" "}
                  {selectedUser.fullName || selectedUser.name || "N/A"}
                </p>

                <p>
                  <strong>Email:</strong> {selectedUser.email || "N/A"}
                </p>

                <p>
                  <strong>Account Status:</strong>{" "}
                  <span
                    className={
                      selectedUser.isBlocked
                        ? "text-red-600 font-semibold"
                        : "text-green-600 font-semibold"
                    }
                  >
                    {selectedUser.isBlocked ? "Blocked" : "Active"}
                  </span>
                </p>
              </div>

              {/* Order History */}
              <div>
                <h3 className="font-bold text-lg mb-4">Order History</h3>

                {ordersPending ? (
                  <p className="text-gray-500">Loading orders...</p>
                ) : ordersError ? (
                  <p className="text-red-600">Failed to load orders.</p>
                ) : userOrders.length === 0 ? (
                  <p className="text-gray-500">
                    This user has not placed any orders.
                  </p>
                ) : (
                  userOrders.map(function (order) {
                    return (
                      <div
                        key={order.id}
                        className="border rounded-lg p-4 mb-4"
                      >
                        <div className="flex justify-between items-center mb-3 gap-3">
                          <p className="font-semibold">Order ID: #{order.id}</p>

                          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                            {order.status || "Pending"}
                          </span>
                        </div>

                        {/* Products */}
                        {(order.products || []).map(function (product, index) {
                          return (
                            <div
                              key={product.productId || index}
                              className="border-t py-3"
                            >
                              <p>
                                <strong>Product:</strong>{" "}
                                {product.name || "N/A"}
                              </p>

                              <p>
                                <strong>Quantity:</strong>{" "}
                                {product.quantity || 1}
                              </p>

                              <p>
                                <strong>Price:</strong> ₹{product.price || 0}
                              </p>
                            </div>
                          );
                        })}

                        <p className="font-bold mt-3">
                          Total: ₹{order.total || 0}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Close Button */}
              <button
                onClick={function () {
                  setView(null);
                }}
                className="w-full bg-gray-900 text-white py-3 rounded-lg mt-5 hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-wrap justify-center items-center gap-4 mt-6">
            <button
              onClick={function () {
                setCurrentPage(validCurrentPage - 1);
              }}
              disabled={validCurrentPage === 1}
              className="bg-gray-700 text-white px-4 py-2 rounded disabled:opacity-40"
            >
              Previous
            </button>

            <span className="font-medium">
              Page {validCurrentPage} of {totalPages}
            </span>

            <button
              onClick={function () {
                setCurrentPage(validCurrentPage + 1);
              }}
              disabled={validCurrentPage === totalPages}
              className="bg-gray-700 text-white px-4 py-2 rounded disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}

        {/* Total Users */}
        <div className="mt-5 text-gray-600">Total Users: {users.length}</div>
      </div>
    </div>
  );
}

export default AdminUsers;
