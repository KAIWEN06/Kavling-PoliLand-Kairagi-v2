import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Container from '../ui/Container';
import logoImg from '../../assets/logos/logo.png';
import { Menu, X, Phone, LogOut, ShieldCheck } from 'lucide-react';
import { supabase } from '../../config/supabase';

const Navbar = ({ activeMenu }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false); // State untuk mendeteksi apakah role admin/editor
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);

    // Fungsi untuk mengecek sesi user dan rolenya di tabel profiles
    const checkUserAndRole = async (session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        // Ambil role dari tabel profiles
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', currentUser.id)
          .single();

        // Jika rolenya admin atau editor, set true
        if (profile && ['admin', 'editor'].includes(profile.role)) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    };

    // 1. Cek sesi awal saat dimuat
    supabase.auth.getSession().then(({ data: { session } }) => {
      checkUserAndRole(session);
    });

    // 2. Listener perubahan status autentikasi
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      checkUserAndRole(session);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      subscription.unsubscribe();
    };
  }, []);

  // Fungsi Logout
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setIsAdmin(false);
      navigate('/login');
    } catch (err) {
      console.error('Gagal logout:', err.message);
    }
  };

  const handleNavClick = (path, e) => {
    setIsOpen(false);

    if (path.startsWith('/#')) {
      e.preventDefault();
      const targetId = path.replace('/#', '');
      
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          const element = document.getElementById(targetId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }, 150);
      } else {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    } else {
      navigate(path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Tentang', path: '/tentang' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Siteplan', path: '/siteplan' },
    { name: 'Progress', path: '/maintenance' },
    { name: 'Kontak', path: '/maintenance' },
  ];

  const isLinkActive = (link) => {
    if (activeMenu && activeMenu.toLowerCase() === link.name.toLowerCase()) return true;
    if (link.path === '/' && location.pathname === '/' && !location.hash) return true;
    if (link.path === '/tentang' && location.pathname === '/tentang') return true;
    if (link.path === '/gallery' && location.pathname === '/gallery') return true;
    return false;
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-slate-900/95 backdrop-blur-md shadow-lg py-3 border-b border-slate-800/80'
          : 'bg-slate-900 py-4'
      }`}
    >
      <Container>
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            onClick={(e) => handleNavClick('/', e)}
            className="flex items-center gap-3 focus:outline-none"
          >
            <img src={logoImg} alt="PoliLand Kairagi Logo" className="h-9 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => {
              const active = isLinkActive(link);
              return (
                <a
                  key={link.name}
                  href={link.path}
                  onClick={(e) => handleNavClick(link.path, e)}
                  className={`text-xs font-semibold tracking-wide transition-all duration-200 relative py-1 ${
                    active ? 'text-blue-400' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {link.name}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full animate-fade-in" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Desktop CTA / Auth Button */}
          <div className="hidden md:flex items-center gap-2.5">
            {/* Tombol WhatsApp HANYA MUNCUL jika BUKAN Admin */}
            {!isAdmin && (
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all duration-300 shadow-md shadow-emerald-950/20 active:scale-95"
              >
                <Phone className="w-3.5 h-3.5 fill-current" />
                <span>WhatsApp</span>
              </a>
            )}

            {/* Indikator / Badge Admin & Tombol Logout jika sudah login */}
            {user && (
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[11px] font-medium px-2.5 py-1.5 rounded-xl">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin Mode</span>
                  </span>
                )}
                <button
                  onClick={handleLogout}
                  title="Keluar Akun"
                  className="inline-flex items-center gap-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white text-xs font-semibold px-3 py-2 rounded-xl border border-rose-500/30 transition-all duration-200 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-slate-300 hover:text-white rounded-lg focus:outline-none"
            aria-label="Toggle Menu"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Nav Menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            isOpen ? 'max-h-[420px] opacity-100 mt-4 pt-4 border-t border-slate-800' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="flex flex-col gap-1 pb-4">
            {navLinks.map((link) => {
              const active = isLinkActive(link);
              return (
                <a
                  key={link.name}
                  href={link.path}
                  onClick={(e) => handleNavClick(link.path, e)}
                  className={`text-sm font-medium py-2.5 px-3 rounded-lg transition-colors ${
                    active
                      ? 'bg-blue-600/20 text-blue-400 font-bold border border-blue-500/30'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}

            {/* WhatsApp Mobile - Disembunyikan jika Admin */}
            {!isAdmin && (
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-3 rounded-xl mt-3 transition-colors shadow-md"
              >
                <Phone className="w-4 h-4 fill-current" />
                <span>Hubungi via WhatsApp</span>
              </a>
            )}

            {/* Tombol Logout & Info Admin versi Mobile */}
            {user && (
              <div className="flex flex-col gap-2 mt-2">
                {isAdmin && (
                  <div className="flex items-center justify-center gap-1.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs py-2 rounded-xl font-medium">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Logged in as Admin</span>
                  </div>
                )}
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white text-xs font-semibold py-3 rounded-xl border border-rose-500/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar (Logout)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </Container>
    </header>
  );
};

export default Navbar;