import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Phone, LogOut, ShieldCheck } from 'lucide-react';

import PillNav from './PillNav';
import Container from '../ui/Container';
import logoImg from '../../assets/logos/logo.png';
import { supabase } from '../../config/supabase';
import { useWhatsappLink } from "../../hooks/useWhatsapp";

const Navbar = () => {
  const whatsappLink = useWhatsappLink();
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // =========================================================
  // SCROLL DETECTION
  // =========================================================
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 0);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // =========================================================
  // AUTH + ROLE
  // =========================================================
  useEffect(() => {
    let mounted = true;

    const checkUserAndRole = async (session) => {
      const currentUser = session?.user ?? null;

      if (!mounted) return;

      setUser(currentUser);

      if (!currentUser) {
        setIsAdmin(false);
        return;
      }

      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', currentUser.id)
          .single();

        if (error) {
          console.error('Gagal mengambil role user:', error.message);

          if (mounted) {
            setIsAdmin(false);
          }

          return;
        }

        if (mounted) {
          setIsAdmin(
            profile &&
            ['admin', 'editor'].includes(profile.role)
          );
        }
      } catch (error) {
        console.error('Gagal mengecek role:', error);

        if (mounted) {
          setIsAdmin(false);
        }
      }
    };

    // Cek session saat pertama kali navbar dimuat
    supabase.auth.getSession().then(({ data: { session } }) => {
      checkUserAndRole(session);
    });

    // Dengarkan perubahan auth
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      checkUserAndRole(session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // =========================================================
  // LOGOUT
  // =========================================================
  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setUser(null);
      setIsAdmin(false);

      navigate('/login');
    } catch (error) {
      console.error('Gagal logout:', error.message);
    }
  };

  // =========================================================
  // NAVIGATION
  // =========================================================
  const handleNavClick = (href) => {
    // Internal route biasa
    if (
      href === '/' ||
      href === '/tentang' ||
      href === '/gallery' ||
      href === '/siteplan' ||
      href === '/maintenance'
    ) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });

      return;
    }

    // Anchor ke section Home
    if (href.startsWith('/#')) {
      const targetId = href.replace('/#', '');

      if (location.pathname !== '/') {
        navigate('/');

        setTimeout(() => {
          const element = document.getElementById(targetId);

          if (element) {
            element.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            });
          }
        }, 150);
      } else {
        const element = document.getElementById(targetId);

        if (element) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      }
    }
  };

  // =========================================================
  // NAVIGATION ITEMS
  // =========================================================
  const navItems = [
    {
      label: 'Home',
      href: '/',
    },
    {
      label: 'Tentang',
      href: '/tentang',
    },
    {
      label: 'Gallery',
      href: '/gallery',
    },
    {
      label: 'Siteplan',
      href: '/siteplan',
    },
    {
      label: 'Progress',
      href: '/maintenance',
    },
    {
      label: 'Kontak',
      href: '/#contact',
    },
  ];

  // =========================================================
  // ACTIVE ROUTE
  // =========================================================
  const getActiveHref = () => {
    if (location.pathname === '/') {
      if (location.hash === '#contact') {
        return '/#contact';
      }

      return '/';
    }

    if (location.pathname === '/tentang') {
      return '/tentang';
    }

    if (location.pathname === '/gallery') {
      return '/gallery';
    }

    if (location.pathname === '/siteplan') {
      return '/siteplan';
    }

    if (location.pathname === '/maintenance') {
      return '/maintenance';
    }

    return location.pathname;
  };

  return (
    <header
      className={`
        fixed
        top-0
        left-0
        right-0
        z-[1000]
        transition-all
        duration-300
        ${
          scrolled
            ? 'bg-slate-900/90 backdrop-blur-md shadow-lg border-b border-slate-800/70'
            : 'bg-transparent'
        }
      `}
    >
      <Container>
        <div className="relative min-h-[72px] flex items-center">

          {/* =================================================
              PILL NAV
          ================================================= */}
          <PillNav
            logo={logoImg}
            logoAlt="PoliLand Kairagi"
            items={navItems}
            activeHref={getActiveHref()}
            className="poliland-pill-nav"
            ease="power2.easeOut"
            baseColor="#0f172a"
            pillColor="#ffffff"
            hoveredPillTextColor="#ffffff"
            pillTextColor="#0f172a"
          />

          {/* =================================================
              DESKTOP ACTIONS
          ================================================= */}
          <div
            className="
              hidden
              md:flex
              absolute
              right-0
              top-1/2
              -translate-y-1/2
              items-center
              gap-2
              z-[1001]
            "
          >

            {/* WhatsApp */}
            {!isAdmin && whatsappLink && (
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    inline-flex
                    items-center
                    gap-2
                    bg-emerald-600
                    hover:bg-emerald-500
                    text-white
                    text-xs
                    font-semibold
                    px-4
                    py-2.5
                    rounded-full
                    transition-all
                    duration-300
                    shadow-md
                    shadow-emerald-950/20
                    active:scale-95
                  "
                >
                  <Phone className="w-3.5 h-3.5 fill-current" />

                  <span>WhatsApp</span>
                </a>
            )}

            {/* User / Admin */}
            {user && (
              <div className="flex items-center gap-2">

                {/* Admin Mode */}
                {isAdmin && (
                  <span
                    className="
                      inline-flex
                      items-center
                      gap-1.5
                      bg-blue-500/10
                      border
                      border-blue-500/30
                      text-blue-400
                      text-[11px]
                      font-medium
                      px-3
                      py-2
                      rounded-full
                    "
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />

                    <span>Admin Mode</span>
                  </span>
                )}

                {/* Logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Keluar Akun"
                  className="
                    inline-flex
                    items-center
                    gap-1.5
                    bg-rose-600/20
                    hover:bg-rose-600
                    text-rose-400
                    hover:text-white
                    text-xs
                    font-semibold
                    px-3
                    py-2.5
                    rounded-full
                    border
                    border-rose-500/30
                    transition-all
                    duration-200
                    cursor-pointer
                  "
                >
                  <LogOut className="w-3.5 h-3.5" />

                  <span>Logout</span>
                </button>

              </div>
            )}

          </div>

          {/* =================================================
              MOBILE ACTIONS
              PillNav sudah memiliki hamburger sendiri.
          ================================================= */}
          {user && (
            <div
              className="
                md:hidden
                absolute
                right-16
                top-1/2
                -translate-y-1/2
                z-[1001]
              "
            >
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar Akun"
                className="
                  inline-flex
                  items-center
                  justify-center
                  w-9
                  h-9
                  rounded-full
                  bg-rose-600/90
                  text-white
                  shadow-md
                "
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </Container>
    </header>
  );
};

export default Navbar;