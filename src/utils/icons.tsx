import {
  LayoutDashboard, Users, TrendingUp, FileText, ShieldAlert, BarChart2, Shuffle,
  Briefcase, Database, Settings, UserCircle, Factory, MapPin, PieChart, UserCheck,
  Package, Building2, Map, FileCheck, FileClock, RefreshCw, HeartPulse, Grid3X3,
  Gauge, BarChart3, Grid2X2, Lightbulb, Upload, Download, ChevronDown, ChevronRight,
  ChevronLeft, Bell, Search, Menu, X, ArrowUp, ArrowDown, Minus, AlertTriangle,
  CheckCircle, Info, XCircle, Star, MoreHorizontal, Filter, Plus, Expand,
  TrendingDown, Activity, DollarSign, Target, Award, Zap, Eye, Edit2, Trash2,
  ExternalLink, Copy, Check, Layers3, Shield, LineChart, Rocket, Sliders, Brain,
  Monitor, Network, Wifi, type LucideIcon,
} from 'lucide-react'

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard, Users, TrendingUp, FileText, ShieldAlert, BarChart2, Shuffle,
  Briefcase, Database, Settings, UserCircle, Factory, MapPin, PieChart, UserCheck,
  Package, Building2, Map, FileCheck, FileClock, RefreshCw, HeartPulse, Grid3X3,
  Gauge, BarChart3, Grid2X2, Lightbulb, Upload, Download, ChevronDown, ChevronRight,
  ChevronLeft, Bell, Search, Menu, X, ArrowUp, ArrowDown, Minus, AlertTriangle,
  CheckCircle, Info, XCircle, Star, MoreHorizontal, Filter, Plus, Expand,
  TrendingDown, Activity, DollarSign, Target, Award, Zap, Eye, Edit2, Trash2,
  ExternalLink, Copy, Check, Layers3, Shield, LineChart, Rocket, Sliders, Brain,
  Monitor, Network, Wifi,
}

interface IconProps {
  name: string
  size?: number
  className?: string
}

export function Icon({ name, size = 18, className }: IconProps) {
  const IconComponent = iconMap[name]
  if (!IconComponent) return null
  return <IconComponent size={size} className={className} />
}
