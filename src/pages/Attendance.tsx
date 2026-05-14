import React, { useEffect, useState } from 'react';
import { collection, addDoc, getDocs, query, where, orderBy, writeBatch, doc } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { Student, Attendance, CLASSES } from '../types';
import { Calendar as CalendarIcon, Check, X, AlertCircle, Save } from 'lucide-react';
import { cn } from '../lib/utils';

export default function AttendanceManager() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedClass, setSelectedClass] = useState('CI');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState<Record<string, { status: 'PRESENT' | 'ABSENT' | 'LATE', reason?: string }>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStudentsByClass();
  }, [selectedClass]);

  const fetchStudentsByClass = async () => {
    try {
      const q = query(collection(db, 'students'), where('class', '==', selectedClass));
      const snap = await getDocs(q);
      const studentList = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
      setStudents(studentList);
      
      // Reset attendance state for new list
      const initial: Record<string, { status: 'PRESENT' | 'ABSENT' | 'LATE', reason?: string }> = {};
      studentList.forEach(s => initial[s.id] = { status: 'PRESENT' });
      setAttendanceData(initial);
      
      // Try to fetch existing attendance for this day
      const attendSnap = await getDocs(query(
        collection(db, 'attendance'),
        where('date', '==', date),
        where('studentId', 'in', studentList.length > 0 ? studentList.map(s => s.id) : ['dummy'])
      ));
      
      const existing: Record<string, { status: 'PRESENT' | 'ABSENT' | 'LATE', reason?: string }> = { ...initial };
      attendSnap.docs.forEach(doc => {
        const data = doc.data() as { studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE', reason?: string };
        existing[data.studentId] = { status: data.status, reason: data.reason };
      });
      setAttendanceData(existing);
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'students/attendance');
    }
  };

  const handleStatusChange = (studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE') => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], status }
    }));
  };

  const saveAttendance = async () => {
    setLoading(true);
    try {
      const batch = writeBatch(db);
      
      for (const [studentId, data] of Object.entries(attendanceData) as [string, { status: 'PRESENT' | 'ABSENT' | 'LATE', reason?: string }][]) {
        // Find existing record to update or just overwrite by checking ID strategy
        // Simpler: use predictable ID like `date_studentId`
        const recordId = `${date}_${studentId}`;
        const ref = doc(db, 'attendance', recordId);
        batch.set(ref, {
          studentId,
          date,
          status: data.status,
          reason: data.reason || ''
        });
      }
      
      await batch.commit();
      alert('Présences enregistrées avec succès');
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'attendance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Appel & Absences</h1>
          <p className="text-slate-500 mt-1">Gérez la présence quotidienne des élèves</p>
        </div>
        <button 
          onClick={saveAttendance}
          disabled={loading || students.length === 0}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg active:scale-95"
        >
          <Save className="w-5 h-5" />
          {loading ? 'Enregistrement...' : 'Enregistrer tout'}
        </button>
      </div>

      <div className="flex flex-wrap gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Date</label>
          <input 
            type="date"
            className="block w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-blue-500"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Classe</label>
          <select 
            className="block w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-blue-500"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[11px] font-bold uppercase tracking-widest">
            <tr>
              <th className="px-8 py-4">Élève</th>
              <th className="px-8 py-4 text-center">Présent</th>
              <th className="px-8 py-4 text-center">Absent</th>
              <th className="px-8 py-4 text-center">Retard</th>
              <th className="px-8 py-4">Commentaire / Motif</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {students.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-4">
                  <span className="font-bold text-slate-800">{s.lastName} {s.firstName}</span>
                </td>
                <td className="px-8 py-4 text-center">
                  <button 
                    onClick={() => handleStatusChange(s.id, 'PRESENT')}
                    className={cn(
                      "p-2 rounded-xl transition-all",
                      attendanceData[s.id]?.status === 'PRESENT' ? "bg-emerald-100 text-emerald-600" : "text-slate-300 hover:text-slate-400"
                    )}
                  >
                    <Check className="w-6 h-6" />
                  </button>
                </td>
                <td className="px-8 py-4 text-center">
                  <button 
                    onClick={() => handleStatusChange(s.id, 'ABSENT')}
                    className={cn(
                      "p-2 rounded-xl transition-all",
                      attendanceData[s.id]?.status === 'ABSENT' ? "bg-red-100 text-red-600" : "text-slate-300 hover:text-slate-400"
                    )}
                  >
                    <X className="w-6 h-6" />
                  </button>
                </td>
                <td className="px-8 py-4 text-center">
                  <button 
                    onClick={() => handleStatusChange(s.id, 'LATE')}
                    className={cn(
                      "p-2 rounded-xl transition-all",
                      attendanceData[s.id]?.status === 'LATE' ? "bg-orange-100 text-orange-600" : "text-slate-300 hover:text-slate-400"
                    )}
                  >
                    <AlertCircle className="w-6 h-6" />
                  </button>
                </td>
                <td className="px-8 py-4">
                  <input 
                    type="text"
                    placeholder="Facultatif..."
                    className="w-full bg-transparent border-b border-slate-100 focus:border-blue-400 outline-none text-sm transition-all"
                    value={attendanceData[s.id]?.reason || ''}
                    onChange={(e) => setAttendanceData(prev => ({
                      ...prev,
                      [s.id]: { ...prev[s.id], reason: e.target.value }
                    }))}
                  />
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td colSpan={5} className="px-8 py-20 text-center text-slate-400 italic">
                  Aucun élève trouvé dans cette classe
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
