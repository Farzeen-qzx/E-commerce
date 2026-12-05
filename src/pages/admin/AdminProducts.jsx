import { useState } from "react";
import toast from "react-hot-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import {
  getAdminProducts,
  addAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
} from "../../services/adminProductService";

// Import all PNG images from assets
const productAssets = import.meta.glob("../../assets/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});

// Get image using its exact image key
function getProductImage(imageKey) {
  if (!imageKey) {
    return "";
  }

  const imagePath = Object.keys(productAssets).find(function (path) {
    const filename = path.split("/").pop().replace(".png", "");

    return filename.toLowerCase() === String(imageKey).toLowerCase();
  });

  return imagePath ? productAssets[imagePath] : "";
}

function AdminProducts() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const productsPerPage = 5;

  // Initial Product Data
  const initialProduct = {
    name: "",
    brand: "",
    category: "",
    price: "",
    stock: "",
    rating: "",
    frontImageKey: "",
    sideImageKey: "",
    backImageKey: "",
    description: "",
  };

  const [product, setProduct] = useState(initialProduct);

  // Fetch Products
  const { data, isPending, isError } = useQuery({
    queryKey: ["adminProducts"],
    queryFn: getAdminProducts,
  });

  // Refresh Products
  function refreshProducts() {
    queryClient.invalidateQueries({
      queryKey: ["adminProducts"],
    });

    queryClient.invalidateQueries({
      queryKey: ["adminDashboard"],
    });
  }

  // Reset Form
  function resetForm() {
    setProduct(initialProduct);
    setEditId(null);
    setShowForm(false);
  }

  // Add Product Mutation
  const addMutation = useMutation({
    mutationFn: addAdminProduct,

    onSuccess: function () {
      refreshProducts();
      resetForm();
      setCurrentPage(1);

      toast.success("Product added successfully!");
    },

    onError: function () {
      toast.error("Failed to add product.");
    },
  });

  // Update Product Mutation
  const updateMutation = useMutation({
    mutationFn: updateAdminProduct,

    onSuccess: function () {
      refreshProducts();
      resetForm();

      toast.success("Product updated successfully!");
    },

    onError: function () {
      toast.error("Failed to update product.");
    },
  });

  // Move Product to Trash Mutation
  const trashMutation = useMutation({
    mutationFn: function (id) {
      return updateAdminProduct({
        id: id,
        product: {
          isDeleted: true,
        },
      });
    },

    onSuccess: function () {
      refreshProducts();

      toast.success("Product moved to Trash successfully!");
    },

    onError: function () {
      toast.error("Failed to move product to Trash.");
    },
  });

  // Permanently Delete Product Mutation
  const deleteMutation = useMutation({
    mutationFn: deleteAdminProduct,

    onSuccess: function () {
      refreshProducts();

      toast.success("Product deleted permanently!");
    },

    onError: function () {
      toast.error("Failed to delete product.");
    },
  });

  // Handle Input Changes
  function handleChange(event) {
    const { name, value } = event.target;

    setProduct(function (previous) {
      return {
        ...previous,
        [name]: value,
      };
    });
  }

  // Open Add Form
  function handleAdd() {
    setProduct(initialProduct);
    setEditId(null);
    setShowForm(true);
  }

  // Open Edit Form
  function handleEdit(item) {
    setProduct({
      name: item.name || "",
      brand: item.brand || "",
      category: item.category || "",
      price: item.price ?? "",
      stock: item.stock ?? "",
      rating: item.rating ?? "",

      // Support older products that used one imageKey
      frontImageKey:
        item.frontImageKey || (item.imageKey ? `front${item.imageKey}` : ""),

      sideImageKey:
        item.sideImageKey || (item.imageKey ? `side${item.imageKey}` : ""),

      backImageKey:
        item.backImageKey || (item.imageKey ? `back${item.imageKey}` : ""),

      description: item.description || "",
    });

    setEditId(item.id);
    setShowForm(true);
  }

  // Submit Form
  function handleSubmit(event) {
    event.preventDefault();

    const productData = {
      ...product,
      price: Number(product.price),
      stock: Number(product.stock),
      rating: Number(product.rating),
    };

    if (editId !== null) {
      updateMutation.mutate({
        id: editId,
        product: productData,
      });
    } else {
      addMutation.mutate(productData);
    }
  }

  // Move Product to Trash
  function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to move this product to Trash?",
    );

    if (confirmed) {
      trashMutation.mutate(id);
    }
  }

  // Permanently Delete Product
  function handlePermanentDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this product? This action cannot be undone.",
    );

    if (confirmed) {
      deleteMutation.mutate(id);
    }
  }

  // View Product Details
  function handleView(id) {
    navigate(`/admin/products/${id}`);
  }

  const isSaving = addMutation.isPending || updateMutation.isPending;

  // All Products
  const allProducts = Array.isArray(data?.data) ? data.data : [];

  // Show Only Active Products
  const products = allProducts.filter(function (item) {
    return item.isDeleted !== true;
  });

  // Pagination Calculations
  const totalPages = Math.ceil(products.length / productsPerPage);

  const validCurrentPage =
    totalPages > 0 ? Math.min(currentPage, totalPages) : 1;

  const lastIndex = validCurrentPage * productsPerPage;
  const firstIndex = lastIndex - productsPerPage;

  const currentProducts = products.slice(firstIndex, lastIndex);

  // Loading State
  if (isPending) {
    return <p className="p-8">Loading products...</p>;
  }

  // Error State
  if (isError) {
    return <p className="p-8 text-red-600">Failed to load products.</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="min-w-0">
        {/* Header */}

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold">Manage Products</h1>

          <button
            onClick={handleAdd}
            className="bg-green-800 text-white px-5 py-3 rounded-lg w-full sm:w-auto"
          >
            Add Product
          </button>
        </div>

        {/* Modal Form */}

        {showForm && (
          <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={resetForm}
          >
            <div
              className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl shadow-xl p-5 sm:p-7"
              onClick={function (event) {
                event.stopPropagation();
              }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="product-form-title"
            >
              {/* Modal Header */}

              <div className="flex justify-between items-center mb-6">
                <h2
                  id="product-form-title"
                  className="text-xl sm:text-2xl font-bold"
                >
                  {editId !== null ? "Edit Product" : "Add New Product"}
                </h2>

                <button
                  type="button"
                  onClick={resetForm}
                  className="text-gray-500 hover:text-red-600 text-2xl font-bold"
                  aria-label="Close form"
                >
                  &times;
                </button>
              </div>

              {/* Product Form */}

              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="name"
                    placeholder="Product Name"
                    value={product.name}
                    onChange={handleChange}
                    required
                    className="border p-3 rounded-lg w-full"
                  />

                  <input
                    type="text"
                    name="brand"
                    placeholder="Brand"
                    value={product.brand}
                    onChange={handleChange}
                    required
                    className="border p-3 rounded-lg w-full"
                  />

                  <input
                    type="text"
                    name="category"
                    placeholder="Category"
                    value={product.category}
                    onChange={handleChange}
                    required
                    className="border p-3 rounded-lg w-full"
                  />

                  <input
                    type="number"
                    name="price"
                    placeholder="Price"
                    value={product.price}
                    onChange={handleChange}
                    min="0"
                    required
                    className="border p-3 rounded-lg w-full"
                  />

                  <input
                    type="number"
                    name="stock"
                    placeholder="Stock"
                    value={product.stock}
                    onChange={handleChange}
                    min="0"
                    required
                    className="border p-3 rounded-lg w-full"
                  />

                  <input
                    type="number"
                    name="rating"
                    placeholder="Rating"
                    value={product.rating}
                    onChange={handleChange}
                    min="0"
                    max="5"
                    step="0.1"
                    required
                    className="border p-3 rounded-lg w-full"
                  />

                  {/* Front Image Key */}

                  <input
                    type="text"
                    name="frontImageKey"
                    placeholder="Front Image Key (frontTrekBackpack)"
                    value={product.frontImageKey}
                    onChange={handleChange}
                    required
                    className="border p-3 rounded-lg w-full sm:col-span-2"
                  />

                  {/* Side Image Key */}

                  <input
                    type="text"
                    name="sideImageKey"
                    placeholder="Side Image Key (sideTrekBackpack)"
                    value={product.sideImageKey}
                    onChange={handleChange}
                    required
                    className="border p-3 rounded-lg w-full sm:col-span-2"
                  />

                  {/* Back Image Key */}

                  <input
                    type="text"
                    name="backImageKey"
                    placeholder="Back Image Key (backTrekBackpack)"
                    value={product.backImageKey}
                    onChange={handleChange}
                    required
                    className="border p-3 rounded-lg w-full sm:col-span-2"
                  />

                  {/* Image Previews */}

                  <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Front Preview */}

                    <div>
                      <p className="font-medium mb-2">Front Image</p>

                      {getProductImage(product.frontImageKey) ? (
                        <img
                          src={getProductImage(product.frontImageKey)}
                          alt="Front"
                          className="w-24 h-24 object-contain border rounded-lg"
                        />
                      ) : (
                        <p className="text-sm text-red-600">
                          Front image not found
                        </p>
                      )}
                    </div>

                    {/* Side Preview */}

                    <div>
                      <p className="font-medium mb-2">Side Image</p>

                      {getProductImage(product.sideImageKey) ? (
                        <img
                          src={getProductImage(product.sideImageKey)}
                          alt="Side"
                          className="w-24 h-24 object-contain border rounded-lg"
                        />
                      ) : (
                        <p className="text-sm text-red-600">
                          Side image not found
                        </p>
                      )}
                    </div>

                    {/* Back Preview */}

                    <div>
                      <p className="font-medium mb-2">Back Image</p>

                      {getProductImage(product.backImageKey) ? (
                        <img
                          src={getProductImage(product.backImageKey)}
                          alt="Back"
                          className="w-24 h-24 object-contain border rounded-lg"
                        />
                      ) : (
                        <p className="text-sm text-red-600">
                          Back image not found
                        </p>
                      )}
                    </div>
                  </div>

                  <textarea
                    name="description"
                    placeholder="Product Description"
                    value={product.description}
                    onChange={handleChange}
                    required
                    className="border p-3 rounded-lg w-full sm:col-span-2"
                    rows="4"
                  />
                </div>

                {/* Form Buttons */}

                <div className="flex flex-col sm:flex-row gap-3 mt-6">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="bg-green-800 text-white px-6 py-3 rounded-lg disabled:opacity-50"
                  >
                    {isSaving
                      ? "Saving..."
                      : editId !== null
                        ? "Update Product"
                        : "Save Product"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="bg-gray-500 text-white px-6 py-3 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>

                {/* Form Errors */}

                {(addMutation.isError || updateMutation.isError) && (
                  <p className="text-red-600 mt-4">
                    Failed to save product. Please try again.
                  </p>
                )}
              </form>
            </div>
          </div>
        )}

        {/* Products Table */}

        <div className="bg-white rounded-xl shadow overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Brand</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center p-12">
                    <h3 className="text-xl font-semibold text-gray-700">
                      No Products Available
                    </h3>

                    <p className="text-gray-500 mt-2">
                      You haven't added any products yet.
                    </p>

                    <button
                      type="button"
                      onClick={handleAdd}
                      className="bg-green-800 text-white px-5 py-2 rounded-lg mt-4"
                    >
                      Add Your First Product
                    </button>
                  </td>
                </tr>
              ) : (
                currentProducts.map(function (item) {
                  return (
                    <tr key={item.id} className="border-t">
                      <td className="p-4 font-medium">{item.name}</td>

                      <td className="p-4">{item.brand}</td>

                      <td className="p-4">{item.category}</td>

                      <td className="p-4">₹{item.price}</td>

                      <td className="p-4">{item.stock==0?"Out of Stock":item.stock}</td>

                      <td className="p-4">
                        <div className="flex gap-2">
                          {/* View Button */}

                          <button
                            onClick={function () {
                              handleView(item.id);
                            }}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
                          >
                            View
                          </button>

                          {/* Edit Button */}

                          <button
                            onClick={function () {
                              handleEdit(item);
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                          >
                            Edit
                          </button>

                          {/* Trash Button */}

                          <button
                            onClick={function () {
                              handleDelete(item.id);
                            }}
                            disabled={trashMutation.isPending}
                            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                          >
                            Trash
                          </button>

                          {/* Permanent Delete Button */}

                          <button
                            onClick={function () {
                              handlePermanentDelete(item.id);
                            }}
                            disabled={deleteMutation.isPending}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}

        {totalPages > 1 && (
          <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-4 mt-6">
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
      </div>
    </div>
  );
}

export default AdminProducts;
