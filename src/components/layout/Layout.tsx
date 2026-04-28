import { ReactNode } from 'react';
import Navbar from './Navbar';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-20">
        {children}
      </main>
      <footer className="py-8 border-t border-white/5 bg-dark-bg/50">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-white/40 text-sm">
            &copy; {new Date().getFullYear()} QuizApp Neon. Crafted with pulse.
          </p>
        </div>
      </footer>
    </div>
  );
}
