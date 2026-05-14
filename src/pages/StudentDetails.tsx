import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, getDocs, query, where, orderBy, deleteDoc } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { Student, Grade, Attendance, Subject } from '../types';
import { 
  ChevronLeft, 
  Trash2, 
  Calendar, 
  BarChart, 
  User, 
  FileText, 
  Clock, 
  AlertCircle,
  GraduationCap
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchAllData(id);
  }, [id]);

  const fetchAllData = async (studentId: string) => {
    try {
      const sDoc = await getDoc(doc(db, 'students', studentId));
      if (!sDoc.exists()) return navigate('/students');
      setStudent({ id: sDoc.id, ...sDoc.data() } as Student);

      const [gSnap, aSnap, subSnap] = await Promise.all([
        getDocs(query(collection(db, 'grades'), where('studentId', '==', studentId))),
        getDocs(query(collection(db, 'attendance'), where('studentId', '==', studentId), orderBy('date', 'desc'))),
        getDocs(collection(db, 'subjects'))
      ]);

      setGrades(gSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Grade)));
      setAttendance(aSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Attendance)));
      setSubjects(subSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subject)));
      setLoading(false);
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, `student/${studentId}`);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Souhaitez-vous vraiment retirer cet élève de l\'école ?')) return;
    try {
      await deleteDoc(doc(db, 'students', id!));
      navigate('/students');
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `students/${id}`);
    }
  };

  if (loading || !student) return <div className="text-center py-20 italic text-slate-400">Chargement du profil...</div>;

  const getSubjectName = (subId: string) => subjects.find(s => s.id === subId)?.name || 'Inconnue';
  const calculateAverage = () => {
    if (grades.length === 0) return 0;
    const sum = grades.reduce((acc, g) => acc + g.value, 0);
    return (sum / grades.length).toFixed(2);
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/students')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors font-medium"
        >
          <ChevronLeft className="w-5 h-5" />
          Retour à la liste
        </button>
        <button 
          onClick={handleDelete}
          className="flex items-center gap-2 text-red-500 hover:bg-red-50 px-4 py-2 rounded-xl transition-all font-medium"
        >
          <Trash2 className="w-4 h-4" />
          Supprimer l'élève
        </button>
      </div>

      {/* Header Info */}
      <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8">
        <div className="w-32 h-32 rounded-3xl bg-blue-50 flex items-center justify-center text-5xl font-black text-blue-600 border-4 border-white shadow-xl">
          {student.firstName[0]}{student.lastName[0]}
        </div>
        <div className="text-center md:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-2">
            <h1 className="text-4xl font-black text-slate-900">{student.lastName} {student.firstName}</h1>
            <span className={cn(
              "px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
              student.gender === 'M' ? "bg-blue-600 text-white" : "bg-pink-600 text-white"
            )}>
              {student.gender === 'M' ? 'Garçon' : 'Fille'}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2 text-slate-500 font-medium">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{format(new Date(student.birthDate), 'dd MMMM yyyy', { locale: fr })}</span>
            </div>
            <div className="flex items-center gap-2">
              < GraduationCap className="w-4 h-4" />
              <span>{student.class}</span>
            </div>
          </div>
        </div>
        <div className="bg-slate-50 p-6 rounded-2xl text-center min-w-[150px]">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Moyenne Générale</p>
          <p className="text-4xl font-black text-blue-600">{calculateAverage()}<span className="text-lg opacity-50 ml-1">/20</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side - Results */}
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                <BarChart className="w-5 h-5 text-blue-600" />
                Notes d'évaluations
              </h3>
            </div>
            <div className="p-0 overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-4">Matière</th>
                    <th className="px-8 py-4">Type</th>
                    <th className="px-8 py-4">Période</th>
                    <th className="px-8 py-4 text-right">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {grades.map(g => (
                    <tr key={g.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-8 py-4 font-bold text-slate-800">{getSubjectName(g.subjectId)}</td>
                      <td className="px-8 py-4">
                        <span className="text-xs font-medium text-slate-500">{g.type}</span>
                      </td>
                      <td className="px-8 py-4">
                        <span className="text-xs text-slate-400">{g.term}</span>
                      </td>
                      <td className="px-8 py-4 text-right">
                        <span className={cn(
                          "font-bold text-lg",
                          g.value >= 10 ? "text-emerald-600" : "text-red-500"
                        )}>
                          {g.value.toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {grades.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-8 py-10 text-center italic text-slate-400">Aucune note enregistrée</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-50">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                <Clock className="w-5 h-5 text-orange-500" />
                Historique des Absences
              </h3>
            </div>
            <div className="p-0">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-4">Date</th>
                    <th className="px-8 py-4">Status</th>
                    <th className="px-8 py-4">Raison</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {attendance.map(a => (
                    <tr key={a.id}>
                      <td className="px-8 py-4 font-medium text-slate-700">{format(new Date(a.date), 'dd/MM/yyyy')}</td>
                      <td className="px-8 py-4">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                          a.status === 'ABSENT' ? "bg-red-50 text-red-600" : "bg-orange-50 text-orange-600"
                        )}>
                          {a.status === 'ABSENT' ? 'Absent' : 'En retard'}
                        </span>
                      </td>
                      <td className="px-8 py-4 text-xs text-slate-500">{a.reason || '-'}</td>
                    </tr>
                  ))}
                  {attendance.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-8 py-10 text-center italic text-slate-400">Parfait ! Aucune absence ni retard.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Side - Documents & Meta */}
        <div className="space-y-8">
          <section className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-3">
              <FileText className="w-5 h-5 text-blue-600" />
              Documents
            </h3>
            <div className="p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-300 transition-all">
              <AlertCircle className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-sm font-bold text-slate-500">Extrait de naissance</p>
              <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Cliquez pour voir</p>
            </div>
          </section>

          <section className="bg-slate-900 p-8 rounded-[2rem] text-white">
            <h3 className="text-lg font-bold mb-4">Informations Parentales</h3>
            <div className="space-y-4 opacity-70 text-sm">
              <p>Dossier administratif complet.</p>
              <div className="h-px bg-white/10 w-full" />
              <p>Inscrit le {new Date(student.createdAt).toLocaleDateString()}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
