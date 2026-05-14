import React, { useEffect, useState } from 'react';
import { collection, addDoc, getDocs, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { Subject } from '../types';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', coefficient: 1 });

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'subjects'), orderBy('name', 'asc')));
      setSubjects(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subject)));
      setLoading(false);
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'subjects');
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'subjects'), formData);
      setFormData({ name: '', coefficient: 1 });
      fetchSubjects();
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'subjects');
    }
  };

  const handleDeleteSubject = async (id: string) => {
    if (!confirm('Supprimer cette matière ?')) return;
    try {
      await deleteDoc(doc(db, 'subjects', id));
      fetchSubjects();
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `subjects/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Matières</h1>
        <p className="text-slate-500 mt-1">Définissez les matières et leurs coefficients</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-1">
          <form onSubmit={handleAddSubject} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6 sticky top-8">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" />
              Nouvelle matière
            </h2>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nom de la matière</label>
              <input 
                required
                type="text" 
                placeholder="Ex: Mathématiques"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-blue-500 transition-all"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Coefficient</label>
              <input 
                required
                type="number" 
                min="1"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-blue-500 transition-all"
                value={formData.coefficient}
                onChange={(e) => setFormData({...formData, coefficient: Number(e.target.value)})}
              />
            </div>
            <button 
              type="submit"
              className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-100"
            >
              Enregistrer
            </button>
          </form>
        </div>

        {/* List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr className="text-slate-400 text-[11px] font-bold uppercase tracking-widest">
                  <th className="px-8 py-4">Nom</th>
                  <th className="px-8 py-4">Coefficient</th>
                  <th className="px-8 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {subjects.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50 group transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-slate-800">{s.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="bg-slate-100 px-3 py-1 rounded-lg text-slate-600 font-bold text-xs">{s.coefficient}</span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button 
                        onClick={() => handleDeleteSubject(s.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {subjects.length === 0 && !loading && (
                  <tr>
                    <td colSpan={3} className="px-8 py-20 text-center text-slate-400 italic">
                      Aucune matière configurée
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
