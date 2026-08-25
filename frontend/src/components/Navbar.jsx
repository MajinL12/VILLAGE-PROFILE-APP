import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const { admin, setAdmin } = useContext(AuthContext);
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    if (setAdmin) setAdmin(null);
    localStorage.removeItem("token");
    navigate("/");
    setMobileOpen(false);
  };

  const closeMenu = () => setMobileOpen(false);

  const routes = {
    profil: admin ? "/admin/manage-profile" : "/profil",
    penduduk: admin ? "/admin/manage-penduduk" : "/data-penduduk",
    berita: admin ? "/admin/manage-berita" : "/berita",
    layanan: admin ? "/admin/manage-layanan" : "/layanan",
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex h-16 items-center justify-between">

          <Link
            to="/"
            onClick={closeMenu}
            className="text-lg sm:text-xl font-bold text-indigo-600"
          >
            Desa Digital
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">

            <Link to="/" className="hover:text-indigo-600">
              Beranda
            </Link>

            <Link
              to={routes.profil}
              className="hover:text-indigo-600"
            >
              Profil {admin && "(Manage)"}
            </Link>

            <Link
              to={routes.penduduk}
              className="hover:text-indigo-600"
            >
              Data Penduduk {admin && "(Manage)"}
            </Link>

            <Link
              to={routes.berita}
              className="hover:text-indigo-600"
            >
              Berita {admin && "(Manage)"}
            </Link>

            <Link
              to={routes.layanan}
              className="hover:text-indigo-600"
            >
              Layanan {admin && "(Manage)"}
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-3">

            {admin ? (
              <>
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  ● Admin Active
                </span>

                <button
                  onClick={handleLogout}
                  className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600 hover:bg-red-100"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/admin/login"
                className="rounded-lg bg-indigo-50 px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-100"
              >
                Login Admin
              </Link>
            )}

          </div>

          <button
            className="md:hidden rounded-lg p-2 hover:bg-gray-100"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

        </div>

      </div>

      {mobileOpen && (
        <div className="md:hidden border-t bg-white shadow-lg">

          <div className="flex flex-col">

            <Link
              to="/"
              onClick={closeMenu}
              className="px-5 py-4 hover:bg-gray-50"
            >
              Beranda
            </Link>

            <Link
              to={routes.profil}
              onClick={closeMenu}
              className="px-5 py-4 hover:bg-gray-50"
            >
              Profil {admin && "(Manage)"}
            </Link>

            <Link
              to={routes.penduduk}
              onClick={closeMenu}
              className="px-5 py-4 hover:bg-gray-50"
            >
              Data Penduduk {admin && "(Manage)"}
            </Link>

            <Link
              to={routes.berita}
              onClick={closeMenu}
              className="px-5 py-4 hover:bg-gray-50"
            >
              Berita {admin && "(Manage)"}
            </Link>

            <Link
              to={routes.layanan}
              onClick={closeMenu}
              className="px-5 py-4 hover:bg-gray-50"
            >
              Layanan {admin && "(Manage)"}
            </Link>

            <div className="border-t p-4">

              {admin ? (
                <>
                  <div className="mb-3 rounded-full bg-green-100 px-3 py-2 text-center text-sm text-green-700">
                    ● Admin Active
                  </div>

                  <button
                    onClick={handleLogout}
                    className="w-full rounded-lg bg-red-50 py-3 text-red-600 hover:bg-red-100"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/admin/login"
                  onClick={closeMenu}
                  className="block w-full rounded-lg bg-indigo-600 py-3 text-center text-white"
                >
                  Login Admin
                </Link>
              )}

            </div>

          </div>
        </div>
      )}
    </nav>
  );
}