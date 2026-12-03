import {
  Activity, Atom, Clapperboard, FileSpreadsheet, FileText, Film, Image, Presentation, Blocks, Box, Boxes, Braces, Cable, CircuitBoard, Cloud, Code, CodeXml, Component, Container,
  Cpu, Database, FileCode, Flame, GitBranch, Globe, HardDrive, Hexagon, Layers, LayoutGrid, Lock, Microchip,
  Monitor, Network, Palette, PenTool, Radio, Rocket, Router, Server, ServerCog, ShieldCheck, Smartphone, Sparkles,
  SquareTerminal, Terminal, Thermometer, Triangle, Webhook, Wifi, Workflow, Zap, type LucideIcon,
} from "lucide-react";

/** Ikon yang bisa dipilih untuk Skill (kurasi agar bundle tetap kecil). */
export const SKILL_ICONS: Record<string, LucideIcon> = {
  code: Code, "code-xml": CodeXml, braces: Braces, "file-code": FileCode, atom: Atom, triangle: Triangle,
  hexagon: Hexagon, flame: Flame, database: Database, smartphone: Smartphone, globe: Globe, webhook: Webhook,
  terminal: Terminal, "square-terminal": SquareTerminal, server: Server, "server-cog": ServerCog, container: Container,
  cloud: Cloud, activity: Activity, workflow: Workflow, "git-branch": GitBranch, "shield-check": ShieldCheck,
  lock: Lock, "hard-drive": HardDrive, network: Network, router: Router, rocket: Rocket,
  "pen-tool": PenTool, palette: Palette, component: Component, layers: Layers, "layout-grid": LayoutGrid,
  sparkles: Sparkles, box: Box, boxes: Boxes, blocks: Blocks, monitor: Monitor,
  cpu: Cpu, microchip: Microchip, "circuit-board": CircuitBoard, radio: Radio, wifi: Wifi, cable: Cable,
  thermometer: Thermometer, zap: Zap,
  image: Image, clapperboard: Clapperboard, film: Film, "file-spreadsheet": FileSpreadsheet, "file-text": FileText, presentation: Presentation,
};

export const SKILL_ICON_NAMES = Object.keys(SKILL_ICONS);

export function getSkillIcon(name: string | null | undefined): LucideIcon {
  return (name && SKILL_ICONS[name]) || Code;
}
