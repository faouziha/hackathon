import { useState } from "react";
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  return (
    <nav className="bg-white border-gray-200 dark:bg-gray-900 shadow-md">
      <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
        {/* Logo */}
        <a href="/" className="flex items-center space-x-3 rtl:space-x-reverse">
          <img
            src="/logo.svg" // replace with your own logo
            className="h-8"
            alt="Logo"
          />
          <span className="self-center text-2xl font-semibold whitespace-nowrap dark:text-white">
            MyApp
          </span>
        </a>

        {/* Hamburger Button (mobile) */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          type="button"
          className="inline-flex items-center p-2 w-10 h-10 justify-center text-sm text-gray-500 rounded-lg 
                     md:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 
                     dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600"
          aria-controls="navbar"
          aria-expanded={isOpen}
        >
          <span className="sr-only">Open main menu</span>
          <svg
            className="w-5 h-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 17 14"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M1 1h15M1 7h15M1 13h15"
            />
          </svg>
        </button>

        {/* Nav Links */}
        <div
          className={`${isOpen ? "block" : "hidden"} w-full md:block md:w-auto`}
          id="navbar"
        >
          <ul className="flex flex-col p-4 mt-4 border border-gray-100 rounded-lg bg-gray-50 
                         md:flex-row md:space-x-6 md:mt-0 md:border-0 md:bg-transparent 
                         dark:bg-gray-800 md:dark:bg-gray-900 dark:border-gray-700">
            <li>
              <a
                href="/"
                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 
                           md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 
                           dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 
                           dark:hover:text-white md:dark:hover:bg-transparent"
              >
                Home
              </a>
            </li>
            
            {isAuthenticated() && (
              <>
                <li>
                  <a
                    href="/problems"
                    className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 
                               md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 
                               dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 
                               dark:hover:text-white md:dark:hover:bg-transparent"
                  >
                    Problems
                  </a>
                </li>
                <li>
                  <a
                    href="/problems/new"
                    className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 
                               md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 
                               dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 
                               dark:hover:text-white md:dark:hover:bg-transparent"
                  >
                    Report
                  </a>
                </li>
                {user?.user_type === 'staff' && (
                  <li>
                    <a
                      href="/staff/dashboard"
                      className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 
                                 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 
                                 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 
                                 dark:hover:text-white md:dark:hover:bg-transparent"
                    >
                      Staff Dashboard
                    </a>
                  </li>
                )}
                {user?.user_type === 'admin' && (
                  <li>
                    <a
                      href="/admin/dashboard"
                      className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 
                                 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 
                                 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 
                                 dark:hover:text-white md:dark:hover:bg-transparent"
                    >
                      Admin Dashboard
                    </a>
                  </li>
                )}
              </>
            )}

            {!isAuthenticated() ? (
              <>
                <li>
                  <a
                    href="/login"
                    className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 
                               md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 
                               dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 
                               dark:hover:text-white md:dark:hover:bg-transparent"
                  >
                    Login
                  </a>
                </li>
                <li>
                  <a
                    href="/signup"
                    className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 
                               md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 
                               dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 
                               dark:hover:text-white md:dark:hover:bg-transparent"
                  >
                    Sign Up
                  </a>
                </li>
              </>
            ) : (
              <>
                <li>
                  <span className="block py-2 px-3 text-sm text-gray-600 md:p-0 dark:text-gray-400">
                    Welcome, {user?.full_name || user?.email}
                  </span>
                </li>
                <li>
                  <button
                    onClick={handleLogout}
                    className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 
                               md:hover:bg-transparent md:border-0 md:hover:text-red-600 md:p-0 
                               dark:text-white md:dark:hover:text-red-400 dark:hover:bg-gray-700 
                               dark:hover:text-white md:dark:hover:bg-transparent"
                  >
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
