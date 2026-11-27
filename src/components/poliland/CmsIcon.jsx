// Kunci ikon sama dengan poliland-mobile/src/utils/cmsIcons.ts.
import React from 'react';
import {
  Leaf, Home, ShieldCheck, MapPin, Banknote, KeyRound, FileText, Car, Droplet,
  Zap, HardHat, GraduationCap, Users, Heart, Award,
} from 'lucide-react';

const ICONS = {
  leaf: Leaf, home: Home, shield: ShieldCheck, location: MapPin, cash: Banknote,
  key: KeyRound, document: FileText, road: Car, water: Droplet, power: Zap,
  build: HardHat, school: GraduationCap, people: Users, care: Heart, award: Award,
};

export function CmsIcon({ name, size = 22 }) {
  const Icon = ICONS[name] || Leaf;
  return <Icon size={size} aria-hidden="true" />;
}
