import Layout from '../components/Layout';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 0,
    expiringSoon: 0,
    expiredItems: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentProducts, setRecentProducts] = useState([]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Получаем статистику
      const statsRes = await fetch('/api/products/stats');
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // Получаем последние продукты
      const productsRes = await fetch('/api/products');
      if (productsRes.ok) {
        const productsData = await productsRes.json();
        // Берем только 5 последних продуктов
        setRecentProducts(productsData.products.slice(0, 5));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Показываем загрузку во время проверки аутентификации
  if (authLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex justify-center items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </Layout>
    );
  }

  // Если пользователь не авторизован, показываем приветственную страницу
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <Link href="/" className="flex items-center">
                  <span className="text-xl font-bold text-green-600">Remind Me</span>
                </Link>
              </div>
              <div className="flex items-center space-x-3">
                <Link
                  href="/login"
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Login
                </Link>
                <Link 
                  href="/signup"
                  className="border border-green-600 text-green-600 hover:bg-green-50 px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Remind Me</h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Monitor your perishable products and take action to reduce waste
            </p>

            {/* Карточки с примерами статистики */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="bg-white rounded-lg shadow-lg p-8 transform transition-transform hover:scale-105">
                <div className="text-5xl font-bold text-gray-900 mb-4">247</div>
                <div className="text-gray-700 font-medium mb-2">Total Products</div>
                <p className="text-gray-500 text-sm">Track all your items in one place</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-lg p-8 transform transition-transform hover:scale-105">
                <div className="text-5xl font-bold text-yellow-600 mb-4">18</div>
                <div className="text-gray-700 font-medium mb-2">Expiring Soon</div>
                <p className="text-gray-500 text-sm">Get alerts before items expire</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-lg p-8 transform transition-transform hover:scale-105">
                <div className="text-5xl font-bold text-red-600 mb-4">5</div>
                <div className="text-gray-700 font-medium mb-2">Expired Items</div>
                <p className="text-gray-500 text-sm">Reduce waste by managing expirations</p>
              </div>
            </div>

            {/* Призыв к действию */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-8 mb-12 border border-green-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Start Managing Your Inventory Today</h2>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Join thousands of users who are reducing waste and saving money with Reminde Me.
                Track expiration dates, get smart alerts, and optimize your inventory management.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/signup"
                  className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium text-lg transition-colors transform hover:scale-105"
                >
                  Get Started Free
                </Link>
                <Link
                  href="/login"
                  className="border-2 border-green-600 text-green-600 hover:bg-green-50 px-8 py-3 rounded-lg font-medium text-lg transition-colors"
                >
                  Sign In
                </Link>
              </div>
            </div>

            {/* Функции */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-green-600 text-3xl mb-4">📊</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Inventory</h3>
                <p className="text-gray-600">Track all your products with expiration dates in one dashboard</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-green-600 text-3xl mb-4">🔔</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Alerts</h3>
                <p className="text-gray-600">Get notifications before products expire</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-green-600 text-3xl mb-4">📱</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Mobile Friendly</h3>
                <p className="text-gray-600">Access your inventory from any device</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Основной dashboard для авторизованных пользователей
  return (
    <Layout>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600 mb-8">
            Welcome back, {user.name}! Here's your inventory overview.
          </p>

          {/* Карточки статистики */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow p-6">
                  <div className="h-8 bg-gray-200 rounded animate-pulse mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-3xl font-bold text-gray-900">{stats.totalProducts}</div>
                <div className="text-gray-500 mt-2">Total Products</div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-3xl font-bold text-yellow-600">{stats.expiringSoon}</div>
                <div className="text-gray-500 mt-2">Expiring Soon</div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-3xl font-bold text-red-600">{stats.expiredItems}</div>
                <div className="text-gray-500 mt-2">Expired Items</div>
              </div>
            </div>
          )}

          <div className="border-t pt-8"></div>

          {/* Основной контент с двумя колонками */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Левая колонка - Recent Products */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Recent Products</h2>
              </div>
              <div className="p-6">
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>
                    ))}
                  </div>
                ) : recentProducts.length > 0 ? (
                  <div className="space-y-4">
                    {recentProducts.map((product) => (
                      <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                        <div>
                          <h3 className="font-medium text-gray-900">{product.name}</h3>
                          <p className="text-sm text-gray-500">{product.category} • {product.quantity} items</p>
                        </div>
                        <div className="flex items-center">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            product.status === 'expired' ? 'bg-red-100 text-red-800' :
                            product.status === 'expiring' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {product.status === 'expired' ? 'Expired' :
                             product.status === 'expiring' ? 'Expiring Soon' : 'Active'}
                          </span>
                        </div>
                      </div>
                    ))}
                    <div className="text-center mt-4">
                      <Link 
                        href="/inventory"
                        className="text-green-600 hover:text-green-700 font-medium text-sm"
                      >
                        View all products →
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <div className="text-4xl mb-4">📦</div>
                    <p className="mb-2">No products yet</p>
                    <p className="text-sm text-gray-400 mb-4">Start by adding your first product</p>
                    <Link 
                      href="/add-product"
                      className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-sm font-medium transition-colors"
                    >
                      + Add Product
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Правая колонка - Quick Actions & Stats */}
            <div className="space-y-8">
              {/* Quick Actions */}
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b">
                  <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
                </div>
                <div className="p-6 space-y-4">
                  <Link 
                    href="/inventory"
                    className="block w-full bg-green-50 text-green-700 hover:bg-green-100 px-4 py-3 rounded-md text-center font-medium transition-colors flex items-center justify-center"
                  >
                    <span className="mr-2">📋</span>
                    View Inventory
                  </Link>
                  
                  <Link 
                    href="/add-product"
                    className="block w-full bg-blue-50 text-blue-700 hover:bg-blue-100 px-4 py-3 rounded-md text-center font-medium transition-colors flex items-center justify-center"
                  >
                    <span className="mr-2">➕</span>
                    Add Product
                  </Link>
                  
                  <Link 
                    href="/notifications"
                    className="block w-full bg-purple-50 text-purple-700 hover:bg-purple-100 px-4 py-3 rounded-md text-center font-medium transition-colors flex items-center justify-center"
                  >
                    <span className="mr-2">🔔</span>
                    View Notifications
                  </Link>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b">
                  <h2 className="text-lg font-semibold text-gray-900">Quick Stats</h2>
                </div>
                <div className="p-6">
                  {loading ? (
                    <div className="space-y-3">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-10 bg-gray-200 rounded animate-pulse"></div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Products without expiration:</span>
                        <span className="font-medium">{stats.totalProducts - stats.expiringSoon - stats.expiredItems}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Expiring in next 7 days:</span>
                        <span className="font-medium text-yellow-600">{stats.expiringSoon}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Already expired:</span>
                        <span className="font-medium text-red-600">{stats.expiredItems}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Total value tracked:</span>
                        <span className="font-medium text-green-600">{stats.totalProducts * 10} $</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Tips */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg shadow p-6 border border-green-100">
                <h3 className="font-semibold text-gray-900 mb-3">💡 Pro Tip</h3>
                <p className="text-sm text-gray-600">
                  Products expiring within 7 days are marked as "Expiring Soon". 
                  Check your notifications regularly to stay updated.
                </p>
              </div>
            </div>
          </div>

          {/* Alert Section */}
          {stats.expiringSoon > 0 || stats.expiredItems > 0 ? (
            <div className="mt-8">
              <div className={`p-4 rounded-lg ${stats.expiredItems > 0 ? 'bg-red-50 border border-red-200' : 'bg-yellow-50 border border-yellow-200'}`}>
                <div className="flex items-center">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${stats.expiredItems > 0 ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
                    {stats.expiredItems > 0 ? '!' : '⏰'}
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium">
                      {stats.expiredItems > 0 
                        ? `You have ${stats.expiredItems} expired item${stats.expiredItems !== 1 ? 's' : ''}`
                        : `You have ${stats.expiringSoon} item${stats.expiringSoon !== 1 ? 's' : ''} expiring soon`
                      }
                    </h3>
                    <p className="text-sm mt-1">
                      {stats.expiredItems > 0
                        ? 'Check your expired items and take action.'
                        : 'Review these items to prevent waste.'
                      }
                    </p>
                  </div>
                  <div className="ml-auto">
                    <Link 
                      href={stats.expiredItems > 0 ? "/inventory?filter=expired" : "/inventory?filter=expiring"}
                      className={`text-sm font-medium ${stats.expiredItems > 0 ? 'text-red-600 hover:text-red-500' : 'text-yellow-600 hover:text-yellow-500'}`}
                    >
                      View →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </Layout>
  );
}