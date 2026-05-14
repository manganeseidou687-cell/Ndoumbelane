import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const { user, login } = useAuth();

  if (user) return <Navigate to="/" />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200 border border-slate-100 overflow-hidden"
      >
        <div className="bg-blue-600 p-8 text-white text-center">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-4xl font-black mx-auto mb-4">
            N
          </div>
          <h1 className="text-2xl font-bold">Bienvenue à NDOUMBELANE</h1>
          <p className="text-blue-100 text-sm mt-2">Accédez à votre espace de gestion scolaire</p>
        </div>
        
        <div className="p-8">
          <button
            onClick={login}
            className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-semibold py-4 rounded-2xl transition-all shadow-sm active:scale-95"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            Se connecter avec Google
          </button>
          
          <div className="mt-8 text-center text-slate-400 text-sm">
            <p>Seul l'administration peut autoriser l'accès</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
