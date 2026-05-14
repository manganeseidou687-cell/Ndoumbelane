import React from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  UserSquare, 
  BookOpen, 
  BarChart2, 
  Calendar, 
  GraduationCap,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { cn } from './lib/utils';

// Pages
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import StudentDetails from './pages/StudentDetails';
import Teachers from './pages/Teachers';
import Subjects from './pages/Subjects';
import Statistics from './pages/Statistics';
import Attendance from './pages/Attendance';
import Grades from './pages/Grades';
import Login from './pages/Login';

const SidebarLink = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link
    to={to}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
      active 
        ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
        : "text-slate-600 hover:bg-slate-100"
    )}
  >
    <Icon className={cn("w-5 h-5", active ? "text-white" : "text-slate-400 group-hover:text-slate-600")} />
    <span className="font-medium text-sm">{label}</span>
    {active && <ChevronRight className="w-4 h-4 ml-auto" />}
  </Link>
);

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            N
          </div>
          <h1 className="font-bold text-xl tracking-tight text-slate-800">NDOUMBELANE</h1>
        </div>

        <nav className="space-y-1 flex-1">
          <SidebarLink to="/" icon={LayoutDashboard} label="Tableau de bord" active={location.pathname === '/'} />
          <SidebarLink to="/students" icon={Users} label="Élèves" active={location.pathname.startsWith('/students')} />
          <SidebarLink to="/teachers" icon={UserSquare} label="Enseignants" active={location.pathname === '/teachers'} />
          <SidebarLink to="/subjects" icon={BookOpen} label="Matières" active={location.pathname === '/subjects'} />
          <SidebarLink to="/classes" icon={GraduationCap} label="Classes (Notes)" active={location.pathname === '/classes'} />
          <SidebarLink to="/attendance" icon={Calendar} label="Absences" active={location.pathname === '/attendance'} />
          <SidebarLink to="/stats" icon={BarChart2} label="Statistiques" active={location.pathname === '/stats'} />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3 mb-6 px-2 text-slate-600">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-semibold text-xs">
              {user.displayName?.[0]}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="font-semibold text-sm truncate">{user.displayName}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider">{user.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all font-medium text-sm"
          >
            <LogOut className="w-5 h-5" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-6 md:p-10">
          {children}
        </div>
      </main>
    </div>
  );
};

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Chargement...</div>;
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;

  return <>{children}</>;
};

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/students" element={<ProtectedRoute><Students /></ProtectedRoute>} />
        <Route path="/students/:id" element={<ProtectedRoute><StudentDetails /></ProtectedRoute>} />
        <Route path="/teachers" element={<ProtectedRoute allowedRoles={['ADMIN']}><Teachers /></ProtectedRoute>} />
        <Route path="/subjects" element={<ProtectedRoute allowedRoles={['ADMIN']}><Subjects /></ProtectedRoute>} />
        <Route path="/classes" element={<ProtectedRoute><Grades /></ProtectedRoute>} />
        <Route path="/attendance" element={<ProtectedRoute><Attendance /></ProtectedRoute>} />
        <Route path="/stats" element={<ProtectedRoute><Statistics /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}
