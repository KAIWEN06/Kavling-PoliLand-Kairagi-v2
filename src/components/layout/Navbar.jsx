import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Map, HardHat, Images, Phone, LogOut, ShieldCheck, MessageCircle } from 'lucide-react';

import logoImg from '../../assets/icons/icons.png';
import { supabase } from '../../config/supabase';
import { useWhatsappLink } from '../../hooks/useWhatsapp';

const NAV_ITEMS = [
  { label: 'Beranda', href: '/' },
  { label: 'Tentang', href: '/tentang' },
  { label: 'Galeri', href: '/gallery' },
  { label: 'Denah', href: '/siteplan' },
  { label: 'Progres', href: '/#progress' },
  { label: 'Kontak', href: '/#contact' },
];

// Urutan dan nama tab sama dengan MobileTabBar di aplikasi.
const TABS = [
  { label: 'Beranda', href: '/', icon: Home },
  { label: 'Denah', href: '/siteplan', icon: Map },
  { label: 'Progres', href: '/#progress', icon: HardHat },
  { label: 'Galeri', href: '/gallery', icon: Images },
  { label: 'Kontak', href: '/#contact', icon: Phone },
];

// Halaman yang dibuka dengan hero hijau: header transparan di atasnya.
const DARK_HERO_ROUTES = ['/', '/tentang', '/gallery'];

const Navbar = () => {
  const whatsappLink = useWhatsappLink();
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Gulir ke section untuk tautan seperti /#contact. Isi di atasnya dimuat
  // belakangan, jadi posisinya diperbaiki sekali lagi setelah halaman tenang.
  useEffect(() => {
    if (!location.hash) return undefined;
    const id = location.hash.slice(1);
    const go = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const first = setTimeout(go, 120);
    const settle = setTimeout(go, 900);
    return () => {
      clearTimeout(first);
      clearTimeout(settle);
    };
  }, [location.pathname, location.hash, location.key]);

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

        if (error) throw error;
        if (mounted) setIsAdmin(['admin', 'editor'].includes(profile?.role));
      } catch (error) {
        console.error('Gagal mengambil role user:', error.message);
        if (mounted) setIsAdmin(false);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => checkUserAndRole(session));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => checkUserAndRole(session));

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
      setIsAdmin(false);
      navigate('/login');
    } catch (error) {
      console.error('Gagal logout:', error.message);
    }
  };

  const current = `${location.pathname}${location.hash}`;
  const isCurrent = (href) => current === href;
  const solid = scrolled || !DARK_HERO_ROUTES.includes(location.pathname);

  return (
    <div className="pl-chrome">
      <header className={`pl-header${solid ? ' is-solid' : ''}`}>
        <div className="pl-wrap pl-header__row">
          <Link to="/" className="pl-brand">
            <img src={logoImg} alt="" width="36" height="36" />
            <span>PoliLand</span>
          </Link>

          <nav aria-label="Menu utama">
            <ul className="pl-nav">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} aria-current={isCurrent(item.href) ? 'page' : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="pl-header__actions">
            {!isAdmin && whatsappLink && (
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="pl-btn pl-btn--gold pl-btn--sm pl-header__wa">
                <MessageCircle size={18} aria-hidden="true" />
                WhatsApp
              </a>
            )}
            {/* Di HP, Tentang tidak ada di tab bar. */}
            <Link to="/tentang" className="pl-header__about">
              Tentang
            </Link>
            {isAdmin && (
              <span className="pl-admin-tag">
                <ShieldCheck size={15} aria-hidden="true" />
                Mode admin
              </span>
            )}
            {user && (
              <button type="button" onClick={handleLogout} className="pl-mini pl-mini--danger" aria-label="Keluar dari akun">
                <LogOut size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </header>

      <nav className="pl-tabbar" aria-label="Menu bawah">
        <ul>
          {TABS.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link to={href} className="pl-tab" aria-current={isCurrent(href) ? 'page' : undefined}>
                <span className="pl-tab__icon">
                  <Icon size={21} aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Navbar;
