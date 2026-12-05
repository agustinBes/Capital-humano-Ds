'use client';
import React from 'react';
import '../globals.css';
import { useState } from 'react';

interface LoginCDU001Props {
  onLoginExitoso: (usuario: string) => void;
}

export default function LoginCDU001({ onLoginExitoso }: LoginCDU001Props) {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (usuario.trim() && password.trim()) {
      onLoginExitoso(usuario);
    }
  };

  return (
    <section className="max-w-md mx-auto border p-6 rounded-xl shadow-md bg-white space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Autenticar usuario</h2>
        <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
          CDU001
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Usuario o Email
          </label>
          <input
            type="text"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            placeholder="consultor@empresa.com"
            className="w-full border p-2 rounded text-black"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Contraseña
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border p-2 rounded text-black"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-semibold py-2.5 rounded-lg hover:bg-blue-700 transition"
        >
          Ingresar al Sistema
        </button>
      </form>
    </section>
  );
}
