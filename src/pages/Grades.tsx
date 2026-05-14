import React, { useEffect, useState } from 'react';
import { collection, addDoc, getDocs, query, where, orderBy, doc, getDoc } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { Student, Subject, Grade, CLASSES, GRADE_TYPES } from '../types';
import { Save, Plus, FileText, LayoutList } from 'lucide-react';
import { cn } from '../lib/utils';

export default function GradeManager() {
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedClass, setSelectedClass] = useState('CI');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedType, setSelectedType] = useState('DEVOIR');
  const [term, setTerm] = useState('1er Semestre');
  const [grades, setGrades] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [selectedClass]);

  const fetchData = async () => {
    try {
      const sSnap = await getDocs(query(collection(db, 'students'), where('class', '==', selectedClass)));
      const subSnap = await getDocs(collection(db, 'subjects'));
      
      const studentList = sSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
      const subjectList = subSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subject));
      
      setStudents(studentList);
      setSubjects(subjectList);
      if (subjectList.length > 0 && !selectedSubject) setSelectedSubject(subjectList[0].id);

      const initialGrades: Record<string, number> = {};
      studentList.forEach(s => initialGrades[s.id] = 0);
      setGrades(initialGrades);
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'grades/data');
    }
  };

  const saveGrades = async () => {
    if (!selectedSubject) return alert('Veuillez sélectionner une matière');
    setLoading(true);
    try {
      for (const [studentId, value] of Object.entries(grades)) {
        await addDoc(collection(db, 'grades'), {
          studentId,
          subjectId: selectedSubject,
          type: selectedType,
          value,
          term,
          date: new Date().toISOString().split('T')[0]
        });
      }
      alert('Notes enregistrées avec succès');
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'grades');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Notes & Évaluations</h1>
        <p className="text-slate-500 mt-1">Saisie des résultats par classe et matière</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Classe</label>
          <select 
            className="block w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Matière</label>
          <select 
            className="block w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Type d'évaluation</label>
          <select 
            className="block w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            {GRADE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Période</label>
          <select 
            className="block w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          >
            <option>1er Semestre</option>
            <option>2ème Semestre</option>
            <option>3ème Semestre</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[11px] font-bold uppercase tracking-widest">
            <tr>
              <th className="px-8 py-4">Élève</th>
              <th className="px-8 py-4">Note (/20)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {students.map((s) => (
              <tr key={s.id}>
                <td className="px-8 py-4">
                  <span className="font-bold text-slate-800">{s.lastName} {s.firstName}</span>
                </td>
                <td className="px-8 py-4">
                  <input 
                    type="number" 
                    min="0" 
                    max="20"
                    step="0.5"
                    className="w-24 px-4 py-2 rounded-lg border border-slate-100 focus:border-blue-500 outline-none font-bold"
                    value={grades[s.id] || 0}
                    onChange={(e) => setGrades({...grades, [s.id]: Number(e.target.value)})}
                  />
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td colSpan={2} className="px-8 py-20 text-center text-slate-400 italic">
                  Aucun élève trouvé
                </td>
              </tr>
            )}
          </tbody>
        </table>
        
        <div className="p-8 border-t border-slate-50 flex justify-end">
          <button 
            onClick={saveGrades}
            disabled={loading || students.length === 0}
            className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95 flex items-center gap-2"
          >
            <Save className="w-5 h-5" />
            Enregistrer les notes
          </button>
        </div>
      </div>
    </div>
  );
}
