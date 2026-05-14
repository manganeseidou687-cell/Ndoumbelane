import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Users, UserSquare, Calendar, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';

const StatCard = ({ icon: Icon, label, value, color }: { icon: any, label: string, value: number, color: string }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <p className="text-slate-500 text-sm font-medium">{label}</p>
    <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    subjects: 0,
    absencesToday: 0
  });

  const [insights, setInsights] = useState<string>('');
  const [loadingInsights, setLoadingInsights] = useState(false);

  const getAIInsights = async () => {
    setLoadingInsights(true);
    try {
      const resp = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stats })
      });
      const data = await resp.json();
      setInsights(data.text);
    } catch (e) {
      setInsights("Impossible de charger les conseils de l'IA pour le moment.");
    } finally {
      setLoadingInsights(false);
    }
  };

  useEffect(() => {
    const fetchStats = async () => {
      const studentsSnap = await getDocs(collection(db, 'students'));
      const teachersSnap = await getDocs(collection(db, 'teachers'));
      const subjectsSnap = await getDocs(collection(db, 'subjects'));
      
      const today = new Date().toISOString().split('T')[0];
      const attendanceSnap = await getDocs(query(
        collection(db, 'attendance'),
        where('date', '==', today),
        where('status', '==', 'ABSENT')
      ));

      setStats({
        students: studentsSnap.size,
        teachers: teachersSnap.size,
        subjects: subjectsSnap.size,
        absencesToday: attendanceSnap.size
      });
    };

    fetchStats();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Tableau de bord</h1>
        <p className="text-slate-500 mt-1">Aperçu global de l'école NDOUMBELANE</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Users} label="Élèves" value={stats.students} color="bg-blue-600" />
        <StatCard icon={UserSquare} label="Enseignants" value={stats.teachers} color="bg-indigo-600" />
        <StatCard icon={GraduationCap} label="Matières" value={stats.subjects} color="bg-emerald-600" />
        <StatCard icon={Calendar} label="Absences aujourd'hui" value={stats.absencesToday} color="bg-orange-600" />
      </div>

      {/* AI Insights Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-blue-700 to-indigo-900 rounded-[2rem] p-8 text-white shadow-xl"
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
              <span className="text-3xl">✨</span> Analyse Assistée par IA
            </h2>
            <p className="text-blue-100 opacity-80 mb-6">
              L'IA Gemini peut analyser vos données scolaires pour vous donner des recommandations.
            </p>
            {insights ? (
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 italic text-blue-50">
                "{insights}"
              </div>
            ) : (
              <button 
                onClick={getAIInsights}
                disabled={loadingInsights}
                className="bg-white text-blue-900 px-8 py-3 rounded-xl font-bold hover:bg-blue-50 transition-all active:scale-95 disabled:opacity-50"
              >
                {loadingInsights ? 'Analyse en cours...' : 'Générer une analyse'}
              </button>
            )}
          </div>
          <div className="w-full md:w-1/3 flex justify-center">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center animate-pulse">
               <span className="text-5xl">🤖</span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-6">Derniers Événements</h2>
          <div className="space-y-4">
            <p className="text-slate-500 italic">Aucun événement récent à afficher.</p>
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-6">Distribution par Classe</h2>
          <div className="h-64 flex items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl">
            <p className="text-slate-300">Graphique bientôt disponible</p>
          </div>
        </div>
      </div>
    </div>
  );
}
