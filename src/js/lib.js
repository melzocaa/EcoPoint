// Bibliotecas empacotadas pelo Vite (nada de CDN: o app funciona sem baixar scripts da internet)
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "leaflet/dist/leaflet.css";
import "../css/estilo.css";
import L from "leaflet";
import {
  createIcons, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, BatteryCharging, Bell, Bookmark, Check,
  CheckCircle2, ChevronRight, Clock, Droplets, FileText, Handshake, Heart, House, Info, Leaf, Lightbulb,
  LocateFixed, LogOut, Map, MapPin, Milk, MonitorSmartphone, Navigation, Package, Pencil, Plus, Recycle, Search,
  Trees, TriangleAlert, User, Wine,
} from "lucide";

const icons = {
  ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, BatteryCharging, Bell, Bookmark, Check, CheckCircle2,
  ChevronRight, Clock, Droplets, FileText, Handshake, Heart, House, Info, Leaf, Lightbulb, LocateFixed,
  LogOut, Map, MapPin, Milk, MonitorSmartphone, Navigation, Package, Pencil, Plus, Recycle, Search, Trees,
  TriangleAlert, User, Wine,
};

// Os scripts das páginas usam L (Leaflet) e lucide.createIcons() como globais
window.L = L;
window.lucide = { createIcons: () => createIcons({ icons }) };
