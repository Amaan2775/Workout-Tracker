import {
  House, ClipboardList, BookOpen, ChartColumn, Settings, Sun, Moon, Plus, Pencil, Copy, Trash2, X,
  Check, CircleCheck, Layers, Clock, GripVertical, Search, Eye, Timer, Shield, Triangle, Footprints,
  Target, HeartPulse, Calendar, Ruler, Download, Upload, FileText, SkipForward, CircleAlert, Info,
  TriangleAlert, CircleHelp, Dumbbell, Play, Flame, Trophy
} from 'lucide-react';

const ICONS = {
  home: House, 'clipboard-list': ClipboardList, 'book-open': BookOpen, 'bar-chart': ChartColumn,
  settings: Settings, sun: Sun, moon: Moon, plus: Plus, pencil: Pencil, copy: Copy, 'trash-2': Trash2,
  x: X, check: Check, 'check-circle': CircleCheck, layers: Layers, clock: Clock,
  'grip-vertical': GripVertical, search: Search, eye: Eye, timer: Timer, shield: Shield,
  triangle: Triangle, footprints: Footprints, target: Target, 'heart-pulse': HeartPulse,
  calendar: Calendar, ruler: Ruler, download: Download, upload: Upload, 'file-text': FileText,
  'skip-forward': SkipForward, 'circle-alert': CircleAlert, info: Info,
  'triangle-alert': TriangleAlert, 'circle-help': CircleHelp, dumbbell: Dumbbell, play: Play,
  flame: Flame, trophy: Trophy
};

export default function Icon({ name, size = 16, ...rest }) {
  const Cmp = ICONS[name] || Dumbbell;
  return <Cmp size={size} strokeWidth={1.5} aria-hidden="true" {...rest} />;
}
