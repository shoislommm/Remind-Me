import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function Inventory() {
  const { user } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    expiringSoon: 0,
    expiredItems: 0,
    noExpiration: 0,
  });
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchProducts();
      fetchStats();
    }
  }, [user]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/products/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        // Удаляем продукт из состояния
        setProducts(products.filter((product) => product.id !== id));
        // Обновляем статистику
        fetchStats();
        alert("Product deleted successfully!");
      } else {
        const data = await res.json();
        alert(data.message || "Error deleting product");
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Error deleting product");
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    if (filter === "all") return true;
    if (filter === "expiring") return product.status === "expiring";
    if (filter === "expired") return product.status === "expired";
    if (filter === "active") return product.status === "active";
    if (filter === "no-expiration") return product.status === "no-expiration";
    return true;
  });

  // Пагинация
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = filteredProducts.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "expiring":
        return "bg-yellow-100 text-yellow-800";
      case "expired":
        return "bg-red-100 text-red-800";
      case "no-expiration":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "active":
        return "Active";
      case "expiring":
        return "Expiring Soon";
      case "expired":
        return "Expired";
      case "no-expiration":
        return "No Expiration";
      default:
        return status;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "No expiration";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Функция для обновления продукта
  const updateProduct = async (id, updatedData) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedData),
      });

      if (res.ok) {
        fetchProducts(); // Обновляем список продуктов
        fetchStats(); // Обновляем статистику
        return true;
      } else {
        const data = await res.json();
        alert(data.message || "Error updating product");
        return false;
      }
    } catch (error) {
      console.error("Error updating product:", error);
      alert("Error updating product");
      return false;
    }
  };

  // Быстрое редактирование количества
  const handleQuantityChange = async (id, newQuantity) => {
    if (newQuantity < 1) {
      alert("Quantity must be at least 1");
      return;
    }

    const product = products.find((p) => p.id === id);
    if (!product) return;

    const success = await updateProduct(id, {
      name: product.name,
      category: product.category,
      quantity: newQuantity,
      expirationDate: product.expirationDate,
      notes: product.notes,
    });

    if (success) {
      alert("Quantity updated successfully!");
    }
  };

  return (
    <Layout>
      <ProtectedRoute>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {/* Заголовок */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Inventory Management
              </h1>
              <p className="text-gray-600">
                Track and manage all products with expiration dates
              </p>
            </div>

            {/* Карточки статистики */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-2xl font-bold text-gray-900">
                  {loading ? "..." : stats.totalProducts}
                </div>
                <div className="text-gray-500 text-sm mt-1">Total Products</div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-2xl font-bold text-yellow-600">
                  {loading ? "..." : stats.expiringSoon}
                </div>
                <div className="text-gray-500 text-sm mt-1">Expiring Soon</div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-2xl font-bold text-red-600">
                  {loading ? "..." : stats.expiredItems}
                </div>
                <div className="text-gray-500 text-sm mt-1">Expired Items</div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-2xl font-bold text-blue-600">
                  {loading ? "..." : stats.noExpiration}
                </div>
                <div className="text-gray-500 text-sm mt-1">No Expiration</div>
              </div>
            </div>

            {/* Фильтры и кнопка добавления */}
            <div className="mb-6 bg-white rounded-lg shadow p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-sm font-medium text-gray-700">
                    Filter by:
                  </span>
                  <button
                    onClick={() => {
                      setFilter("all");
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1 text-sm rounded-full ${
                      filter === "all"
                        ? "bg-green-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    All ({products.length})
                  </button>
                  <button
                    onClick={() => {
                      setFilter("expiring");
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1 text-sm rounded-full ${
                      filter === "expiring"
                        ? "bg-yellow-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Expiring Soon ({stats.expiringSoon})
                  </button>
                  <button
                    onClick={() => {
                      setFilter("expired");
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1 text-sm rounded-full ${
                      filter === "expired"
                        ? "bg-red-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Expired ({stats.expiredItems})
                  </button>
                  <button
                    onClick={() => {
                      setFilter("active");
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1 text-sm rounded-full ${
                      filter === "active"
                        ? "bg-green-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Active (
                    {stats.totalProducts -
                      stats.expiringSoon -
                      stats.expiredItems}
                    )
                  </button>
                </div>

                <button
                  onClick={() => router.push("/add-product")}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap"
                >
                  + Add New Product
                </button>
              </div>
            </div>

            {/* Таблица инвентаря */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Products Inventory
                  </h2>
                  <span className="text-sm text-gray-500">
                    {filteredProducts.length} product
                    {filteredProducts.length !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              {loading ? (
                <div className="p-8">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
                  </div>
                </div>
              ) : filteredProducts.length > 0 ? (
                <>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Product Name
                          </th>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Category
                          </th>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Quantity
                          </th>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Expiration Date
                          </th>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Status
                          </th>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {currentProducts.map((product) => (
                          <tr key={product.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {product.name}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">
                                {product.category || "-"}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center space-x-2">
                                <div className="text-sm text-gray-900">
                                  {product.quantity}
                                </div>
                                <button
                                  onClick={() => {
                                    const newQuantity = prompt(
                                      "Enter new quantity:",
                                      product.quantity
                                    );
                                    if (newQuantity !== null) {
                                      handleQuantityChange(
                                        product.id,
                                        parseInt(newQuantity)
                                      );
                                    }
                                  }}
                                  className="text-xs text-blue-600 hover:text-blue-800"
                                >
                                  Edit
                                </button>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">
                                {formatDate(product.expirationDate)}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                  product.status
                                )}`}
                              >
                                {getStatusText(product.status)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex space-x-3">
                                <button
                                  onClick={() =>
                                    router.push(`/edit-product/${product.id}`)
                                  }
                                  className="text-green-600 hover:text-green-900"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => deleteProduct(product.id)}
                                  disabled={deleteLoading}
                                  className="text-red-600 hover:text-red-900 disabled:opacity-50"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Пагинация */}
                  <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                    <div className="flex-1 flex justify-between sm:hidden">
                      <button
                        onClick={() =>
                          currentPage > 1 && paginate(currentPage - 1)
                        }
                        disabled={currentPage === 1}
                        className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <button
                        onClick={() =>
                          currentPage < totalPages && paginate(currentPage + 1)
                        }
                        disabled={currentPage === totalPages}
                        className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm text-gray-700">
                          Showing{" "}
                          <span className="font-medium">
                            {filteredProducts.length > 0
                              ? indexOfFirstItem + 1
                              : 0}
                          </span>{" "}
                          to{" "}
                          <span className="font-medium">
                            {Math.min(indexOfLastItem, filteredProducts.length)}
                          </span>{" "}
                          of{" "}
                          <span className="font-medium">
                            {filteredProducts.length}
                          </span>{" "}
                          results
                        </p>
                      </div>
                      <div>
                        <nav
                          className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                          aria-label="Pagination"
                        >
                          <button
                            onClick={() =>
                              currentPage > 1 && paginate(currentPage - 1)
                            }
                            disabled={currentPage === 1}
                            className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <span className="sr-only">Previous</span>
                            <svg
                              className="h-5 w-5"
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path
                                fillRule="evenodd"
                                d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>

                          {Array.from({ length: totalPages }, (_, i) => i + 1)
                            .filter((page) => {
                              // Показываем только первые 3, последние 3 и текущую страницу
                              if (totalPages <= 7) return true;
                              if (page === 1 || page === totalPages)
                                return true;
                              if (
                                page >= currentPage - 1 &&
                                page <= currentPage + 1
                              )
                                return true;
                              return false;
                            })
                            .map((page, index, array) => (
                              <div key={page} className="flex items-center">
                                {index > 0 && array[index - 1] !== page - 1 && (
                                  <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                                    ...
                                  </span>
                                )}
                                <button
                                  onClick={() => paginate(page)}
                                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                    currentPage === page
                                      ? "z-10 bg-green-50 border-green-500 text-green-600"
                                      : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                                  }`}
                                >
                                  {page}
                                </button>
                              </div>
                            ))}

                          <button
                            onClick={() =>
                              currentPage < totalPages &&
                              paginate(currentPage + 1)
                            }
                            disabled={currentPage === totalPages}
                            className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <span className="sr-only">Next</span>
                            <svg
                              className="h-5 w-5"
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path
                                fillRule="evenodd"
                                d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>
                        </nav>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-lg mb-2">
                    No products found
                  </div>
                  <div className="text-gray-500 mb-4">
                    {filter === "all"
                      ? "You haven't added any products yet."
                      : `No products match the "${filter}" filter.`}
                  </div>
                  <button
                    onClick={() => router.push("/add-product")}
                    className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-sm font-medium transition-colors"
                  >
                    + Add Your First Product
                  </button>
                </div>
              )}
            </div>

            {/* Быстрые действия */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-green-900 mb-3">
                  Quick Actions
                </h3>
                <div className="space-y-3">
                  <button
                    onClick={() => router.push("/add-product")}
                    className="w-full text-left px-4 py-3 bg-green-100 hover:bg-green-200 text-green-700 rounded-md transition-colors flex items-center justify-between"
                  >
                    <span>Add New Product</span>
                    <span>+</span>
                  </button>
                  <button
                    onClick={() => {
                      const category = prompt("Enter category to filter by:");
                      if (category) {
                        const filtered = products.filter(
                          (p) =>
                            p.category &&
                            p.category
                              .toLowerCase()
                              .includes(category.toLowerCase())
                        );
                        setFilter("all");
                        // Можно добавить логику для фильтрации по категории
                        alert(
                          `Found ${filtered.length} products in "${category}"`
                        );
                      }
                    }}
                    className="w-full text-left px-4 py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-md transition-colors"
                  >
                    Filter by Category
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-3">
                  Inventory Summary
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Products:</span>
                    <span className="font-medium">{stats.totalProducts}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expiring Soon:</span>
                    <span className="font-medium text-yellow-600">
                      {stats.expiringSoon}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expired:</span>
                    <span className="font-medium text-red-600">
                      {stats.expiredItems}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Updated:</span>
                    <span className="font-medium">
                      {new Date().toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    </Layout>
  );
}
