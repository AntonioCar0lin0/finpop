import { Bot, LineChart, Map, Theater, Trophy, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  short: string;
  icon: LucideIcon;
  color: string;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/trilha", label: "Minha Trilha", short: "Trilha", icon: Map, color: "#10B981" },
  { href: "/perfil", label: "Meu Perfil Pop", short: "Perfil", icon: Theater, color: "#8B5CF6" },
  { href: "/mentor", label: "Mentor IA Pop", short: "Mentor IA", icon: Bot, color: "#EC4899" },
  { href: "/simulador", label: "Simulador Real", short: "Simulador", icon: LineChart, color: "#0EA5E9" },
  { href: "/conquistas", label: "Conquistas & Ranking", short: "Conquistas", icon: Trophy, color: "#F59E0B" },
];
