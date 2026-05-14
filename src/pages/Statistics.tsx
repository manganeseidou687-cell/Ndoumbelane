import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Grade, Subject, CLASSES } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

export default function Statistics() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classStats, setClassStats] = useState<any[]>([]);
  const [subjectStats, setSubjectStats] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [gSnap, sSnap, stSnap] = await Promise.all([
      getDocs(collection(db, 'grades')),
      getDocs(collection(db, 'subjects')),
      getDocs(collection(db, 'students'))
    ]);

    const gradesList = gSnap.docs.map(doc => doc.data() as Grade);
    const subjectsList = sSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subject));
    const studentsList = stSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));

    setGrades(gradesList);
    setSubjects(subjectsList);

    // Process subject stats
    const subData = subjectsList.map(s => {
      const subGrades = gradesList.filter(g => g.subjectId === s.id);
      const avg = subGrades.length > 0 
        ? subGrades.reduce((acc, curr) => acc + curr.value, 0) / subGrades.length 
        : 0;
      return { name: s.name, Moyenne: Number(avg.toFixed(2)) };
    });
    setSubjectStats(subData);

    // Process class stats
    const clsData = CLASSES.map(c => {
      const classStudentIds = studentsList.filter(s => s.class === c).map(s => s.id);
      const classGrades = gradesList.filter(g => classStudentIds.includes(g.studentId));
      const avg = classGrades.length > 0 
        ? classGrades.reduce((acc, curr) => acc + curr.value, 0) / classGrades.length 
        : 0;
      return { name: c, Moyenne: Number(avg.toFixed(2)) };
    });
    setClassStats(clsData);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Statistiques de Réussite</h1>
        <p className="text-slate-500 mt-1">Analyse des performances par classe et par matière</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* By Subject */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-8">Moyennes par Matière</h2>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 20]} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="Moyenne" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* By Class */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-8">Performance par Classe</h2>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={classStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 20]} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="Moyenne" 
                  stroke="#6366f1" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
