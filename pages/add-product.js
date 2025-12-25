import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";
import { useState } from "react";
import { useRouter } from "next/router";

export default function AddProduct() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    productName: "",
    category: "",
    quantity: "",
    expirationDate: "",
    notes: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
    if (errorMessage) setErrorMessage("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.productName.trim()) {
      newErrors.productName = "Product name is required";
    }

    if (!formData.category.trim()) {
      newErrors.category = "Category is required";
    }

    if (!formData.quantity || Number(formData.quantity) <= 0) {
      newErrors.quantity = "Please enter a valid quantity";
    }

    // Проверка даты срока годности (теперь обязательная!)
    if (!formData.expirationDate) {
      newErrors.expirationDate = "Expiration date is required";
    } else {
      const selectedDate = new Date(formData.expirationDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        newErrors.expirationDate = "Expiration date cannot be in the past";
      }
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/products/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.productName,
          category: formData.category,
          quantity: formData.quantity,
          expirationDate: formData.expirationDate,
          notes: formData.notes,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        // Сброс формы и редирект
        setFormData({
          productName: "",
          category: "",
          quantity: "",
          expirationDate: "",
          notes: "",
        });
        router.push("/inventory");
      } else {
        setErrorMessage(data.message || "Failed to create product");
      }
    } catch (error) {
      console.error("Error creating product:", error);
      setErrorMessage("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push("/inventory");
  };

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Добавим недостающую функцию getNextWeekDate
  const getNextWeekDate = () => {
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    const year = nextWeek.getFullYear();
    const month = String(nextWeek.getMonth() + 1).padStart(2, '0');
    const day = String(nextWeek.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Добавим функцию getNextMonthDate
  const getNextMonthDate = () => {
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);
    const year = nextMonth.getFullYear();
    const month = String(nextMonth.getMonth() + 1).padStart(2, '0');
    const day = String(nextMonth.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return (
    <Layout>
      <ProtectedRoute>
        <div className="max-w-6xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {/* Заголовок */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Add New Product
              </h1>
              <p className="text-gray-600">
                Keep your inventory up-to-date by adding new products with
                expiration dates and details.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600">{errorMessage}</p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Левая колонка - Форма */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow">
                  {/* Заголовок секции */}
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">
                      Product Information
                    </h2>
                    <p className="text-gray-600 text-sm mt-1">
                      Enter the details of the product you want to add to your
                      inventory
                    </p>
                  </div>

                  {/* Форма */}
                  <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
                    {/* Product Name */}
                    <div>
                      <label
                        htmlFor="productName"
                        className="block text-sm font-medium text-gray-900 mb-2"
                      >
                        Product Name
                      </label>
                      <input
                        type="text"
                        id="productName"
                        name="productName"
                        value={formData.productName}
                        onChange={handleChange}
                        placeholder="Enter product name"
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors ${
                          errors.productName
                            ? "border-red-300"
                            : "border-gray-300"
                        }`}
                      />
                      {errors.productName && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.productName}
                        </p>
                      )}
                    </div>

                    {/* Category */}
                    <div>
                      <label
                        htmlFor="category"
                        className="block text-sm font-medium text-gray-900 mb-2"
                      >
                        Category
                      </label>
                      <input
                        type="text"
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        placeholder="Enter product category"
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors ${
                          errors.category
                            ? "border-red-300"
                            : "border-gray-300"
                        }`}
                      />
                      {errors.category && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.category}
                        </p>
                      )}
                    </div>

                    {/* Quantity */}
                    <div>
                      <label
                        htmlFor="quantity"
                        className="block text-sm font-medium text-gray-900 mb-2"
                      >
                        Quantity
                      </label>
                      <input
                        type="number"
                        id="quantity"
                        name="quantity"
                        min="1"
                        value={formData.quantity}
                        onChange={handleChange}
                        placeholder="Enter quantity"
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors ${
                          errors.quantity
                            ? "border-red-300"
                            : "border-gray-300"
                        }`}
                      />
                      {errors.quantity && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.quantity}
                        </p>
                      )}
                    </div>

                    {/* Разделитель */}
                    <div className="border-t pt-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Expiration Date *
                      </h3>

                      {/* Быстрый выбор даты */}
                      <div className="mb-4">
                        <p className="text-sm text-gray-600 mb-3">
                          Quick select:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                expirationDate: getTodayDate(),
                              }))
                            }
                            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm transition-colors"
                          >
                            Today
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                expirationDate: getNextWeekDate(),
                              }))
                            }
                            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm transition-colors"
                          >
                            Next Week
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                expirationDate: getNextMonthDate(),
                              }))
                            }
                            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm transition-colors"
                          >
                            Next Month
                          </button>
                        </div>
                      </div>

                      {/* Выбор даты */}
                      <div>
                        <input
                          type="date"
                          id="expirationDate"
                          name="expirationDate"
                          value={formData.expirationDate}
                          onChange={handleChange}
                          min={getTodayDate()}
                          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors ${
                            errors.expirationDate
                              ? "border-red-300"
                              : "border-gray-300"
                          }`}
                          required
                        />
                        {errors.expirationDate && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.expirationDate}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-gray-500">
                          * Expiration date is required
                        </p>
                      </div>

                      {/* Отображение выбранной даты */}
                      {formData.expirationDate && (
                        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-md">
                          <p className="text-sm text-blue-700">
                            Expiration date set to:{" "}
                            <span className="font-medium">
                              {new Date(
                                formData.expirationDate
                              ).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </span>
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Дополнительные заметки */}
                    <div>
                      <label
                        htmlFor="notes"
                        className="block text-sm font-medium text-gray-900 mb-2"
                      >
                        Additional Notes (Optional)
                      </label>
                      <textarea
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="Add any additional information about the product..."
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors"
                      />
                    </div>

                    {/* Кнопки формы */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <span className="flex items-center justify-center">
                            <svg
                              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              ></circle>
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              ></path>
                            </svg>
                            Adding Product...
                          </span>
                        ) : (
                          "Add Product"
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleCancel}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-medium transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Правая колонка - Быстрые подсказки */}
              <div>
                <div className="bg-white rounded-lg shadow sticky top-6">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Quick Tips
                    </h3>
                  </div>
                  <div className="px-6 py-6">
                    <ul className="space-y-4">
                      <li className="flex items-start">
                        <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                          <span className="text-green-600 text-sm">✓</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Required Fields
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            Product name, category, quantity, and expiration date are required
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start">
                        <div className="flex-shrink-0 w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                          <span className="text-yellow-600 text-sm">⏰</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Expiring Soon Alert
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            Products expiring within 7 days will be marked as expiring soon
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start">
                        <div className="flex-shrink-0 w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                          <span className="text-red-600 text-sm">!</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Expired Products
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            Products past their expiration date will be marked as expired
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start">
                        <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                          <span className="text-blue-600 text-sm">📅</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Date Format
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            Use YYYY-MM-DD format or click quick select buttons
                          </p>
                        </div>
                      </li>
                    </ul>

                    {/* Статистика */}
                    <div className="mt-8 pt-6 border-t">
                      <h4 className="text-sm font-medium text-gray-900 mb-3">
                        Inventory Stats
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <div className="text-2xl font-bold text-green-600">
                            Today
                          </div>
                          <div className="text-xs text-gray-500">
                            {getTodayDate()}
                          </div>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <div className="text-2xl font-bold text-blue-600">
                            Next Week
                          </div>
                          <div className="text-xs text-gray-500">
                            {getNextWeekDate()}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Быстрые категории */}
                    <div className="mt-6">
                      <h4 className="text-sm font-medium text-gray-900 mb-3">
                        Common Categories
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {[
                          "Dairy",
                          "Meat",
                          "Vegetables",
                          "Fruits",
                          "Bakery",
                          "Beverages",
                          "Snacks",
                          "Frozen",
                        ].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                category: cat,
                              }))
                            }
                            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm transition-colors"
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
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