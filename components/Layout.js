import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const isAuthPage = router.pathname === '/login' || router.pathname === '/signup';

  const isActive = (path) => router.pathname === path;

  // Для страниц логина/регистрации не показываем навигацию
  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <span className="text-xl font-bold text-green-600">Reminde Me</span>
              </Link>
            </div>
            
            <div className="hidden md:flex items-center space-x-4">
              <Link 
                href="/inventory" 
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/inventory') 
                    ? 'text-green-600 bg-green-50' 
                    : 'text-gray-700 hover:text-green-600'
                }`}
              >
                View Inventory
              </Link>
              <Link 
                href="/add-product" 
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/add-product') 
                    ? 'text-green-600 bg-green-50' 
                    : 'text-gray-700 hover:text-green-600'
                }`}
              >
                Add Product
              </Link>
              <Link 
                href="/notifications" 
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/notifications') 
                    ? 'text-green-600 bg-green-50' 
                    : 'text-gray-700 hover:text-green-600'
                }`}
              >
                View Notifications
              </Link>
            </div>

            <div className="flex items-center space-x-3">
              {user ? (
                <div className="flex items-center space-x-3">
                  <div className="hidden sm:flex items-center space-x-2">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 text-sm font-medium">
                        {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                      </span>
                    </div>
                    <span className="text-gray-700 text-sm">{user.name}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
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
              )}
            </div>
          </div>

          <div className="md:hidden pb-3">
            <div className="flex space-x-4">
              <Link 
                href="/inventory" 
                className={`px-2 py-1 rounded text-sm font-medium ${
                  isActive('/inventory') ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:text-green-600'
                }`}
              >
                Inventory
              </Link>
              <Link 
                href="/add-product" 
                className={`px-2 py-1 rounded text-sm font-medium ${
                  isActive('/add-product') ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:text-green-600'
                }`}
              >
                Add Product
              </Link>
              <Link 
                href="/notifications" 
                className={`px-2 py-1 rounded text-sm font-medium ${
                  isActive('/notifications') ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:text-green-600'
                }`}
              >
                Notifications
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main>{children}</main>
    </div>
  );
}