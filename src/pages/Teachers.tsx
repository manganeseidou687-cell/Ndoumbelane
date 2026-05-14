import React, { useEffect, useState } from 'react';
import { collection, addDoc, getDocs, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { Teacher, Subject } from '../types';
import { Search, UserPlus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Teachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    subjectId: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const tSnap = await getDocs(query(collection(db, 'teachers'), orderBy('lastName', 'asc')));
      const sSnap = await getDocs(collection(db, 'subjects'));
      setTeachers(tSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Teacher)));
      setSubjects(sSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subject)));
      setLoading(false);
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'teachers');
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'teachers'), formData);
      setIsAddModalOpen(false);
      setFormData({ firstName: '', lastName: '', subjectId: '' });
      fetchData();
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'teachers');
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    if (!confirm('Voulez-vous vraiment supprimer cet enseignant ?')) return;
    try {
      await deleteDoc(doc(db, 'teachers', id));
      fetchData();
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `teachers/${id}`);
    }
  };

  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || 'Non spécifiée';

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Enseignants</h1>
          <p className="text-slate-500 mt-1">Gérez l'équipe pédagogique</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-indigo-100 active:scale-95"
        >
          <UserPlus className="w-5 h-5" />
          Ajouter un enseignant
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teachers.map((t) => (
          <motion.div 
            layout
            key={t.id} 
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative group"
          >
            <button 
              onClick={() => handleDeleteTeacher(t.id)}
              className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-4 text-indigo-600 font-bold text-xl">
              {t.firstName[0]}{t.lastName[0]}
            </div>
            <h3 className="text-lg font-bold text-slate-800">{t.lastName} {t.firstName}</h3>
            <p className="text-slate-400 text-sm mt-1">{getSubjectName(t.subjectId)}</p>
          </motion.div>
        ))}
        {teachers.length === 0 && !loading && (
          <div className="col-span-full py-20 text-center text-slate-400 font-medium italic">
            Aucun enseignant enregistré
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <form onSubmit={handleAddTeacher}>
                <div className="px-8 py-6 bg-slate-50 border-bottom border-slate-100 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-800">Ajouter un enseignant</h2>
                  <button 
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    Fermer
                  </button>
                </div>
                
                <div className="p-8 space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Prénom</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 transition-all"
                      value={formData.firstName}
                      onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Nom</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 transition-all"
                      value={formData.lastName}
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Matière</label>
                    <select 
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 transition-all"
                      value={formData.subjectId}
                      onChange={(e) => setFormData({...formData, subjectId: e.target.value})}
                    >
                      <option value="">Sélectionnez une matière</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>
                
                <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
                  <button 
                    type="button" 
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-all"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                  >
                    Ajouter l'enseignant
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
