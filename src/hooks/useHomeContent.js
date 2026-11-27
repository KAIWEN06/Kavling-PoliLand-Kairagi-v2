// Isi Beranda yang diatur Admin lewat aplikasi mobile: tabel `home_hero`,
// `home_features`, dan baris berkunci di tabel `contacts`. Hanya dibaca di sini.
import { useEffect, useState } from 'react';
import { supabase } from '../config/supabase';

// Sama dengan HOME_KEYS di poliland-mobile/src/utils/homeContent.ts
const HOME_KEYS = {
  highlights: 'home_highlights',
  aboutPoints: 'about_points',
  aboutDescription: 'about_description',
  ctaTitle: 'cta_title',
  ctaText: 'cta_text',
};

function parseList(raw) {
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

let pending = null;

async function fetchContent() {
  const [hero, features, contacts] = await Promise.all([
    supabase.from('home_hero').select('*').eq('is_active', true).order('updated_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('home_features').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
    supabase.from('contacts').select('*'),
  ]);
  [hero, features, contacts].forEach((result) => {
    if (result.error) console.error('Gagal memuat isi Beranda:', result.error.message);
  });

  const rows = contacts.data || [];
  const valueOf = (key) => String(rows.find((row) => row.key === key)?.value ?? '').trim();

  return {
    hero: hero.data || null,
    features: features.data || [],
    whatsapp: valueOf('whatsapp'),
    aboutDescription: valueOf(HOME_KEYS.aboutDescription),
    aboutPoints: parseList(valueOf(HOME_KEYS.aboutPoints)).map((p) => String(p ?? '').trim()).filter(Boolean),
    highlights: parseList(valueOf(HOME_KEYS.highlights))
      .map((item) => ({
        icon: String(item?.icon ?? 'shield'),
        value: String(item?.value ?? '').trim(),
        label: String(item?.label ?? '').trim(),
      }))
      .filter((item) => item.value && item.label),
    ctaTitle: valueOf(HOME_KEYS.ctaTitle),
    ctaText: valueOf(HOME_KEYS.ctaText),
  };
}

const EMPTY = {
  hero: null,
  features: [],
  whatsapp: '',
  aboutDescription: '',
  aboutPoints: [],
  highlights: [],
  ctaTitle: '',
  ctaText: '',
};

/** Beberapa section memakai data yang sama, jadi permintaan yang sedang berjalan dipakai bersama. */
export function useHomeContent() {
  const [state, setState] = useState({ ...EMPTY, loading: true });

  useEffect(() => {
    let mounted = true;
    if (!pending) {
      pending = fetchContent().finally(() => {
        pending = null;
      });
    }
    pending
      .then((data) => mounted && setState({ ...data, loading: false }))
      .catch((error) => {
        console.error('Gagal memuat isi Beranda:', error);
        if (mounted) setState({ ...EMPTY, loading: false });
      });
    return () => {
      mounted = false;
    };
  }, []);

  return state;
}
