'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const Fireworks = dynamic(() => import('./Fireworks'), { ssr: false });

export default function Home() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');

    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name }),
    });

    const data = await res.json();

    if (res.ok) {
      setStatus('success');
      setMessage("You're on the list! We'll be in touch soon.");
      setEmail('');
      setName('');
    } else {
      setStatus('error');
      setMessage(data.error || 'Something went wrong. Please try again.');
    }
  }

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1208 50%, #0a0a0a 100%)' }}
    >
      {/* Canvas fireworks */}
      <Fireworks />

      {/* Static sparkles behind content */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="sparkle absolute text-yellow-300 text-xs"
            style={{
              left: `${(i * 8.3) % 100}%`,
              top: `${(i * 13.7) % 100}%`,
              animationDelay: `${i * 0.3}s`,
            }}
          >✦</div>
        ))}
      </div>

      {/* Content */}
      <div className="relative flex flex-col items-center" style={{ zIndex: 2 }}>

        {/* 2027 badge */}
        <div
          className="mb-6 px-6 py-2 rounded-full text-xs tracking-[0.5em] uppercase font-medium"
          style={{
            background: 'linear-gradient(90deg, #c9a84c22, #c9a84c55, #c9a84c22)',
            border: '1px solid rgba(201,168,76,0.4)',
            color: '#f5d98b',
          }}
        >
          ✦ &nbsp;Happy New Year 2027&nbsp; ✦
        </div>

        {/* Logo / Brand */}
        <div className="float text-center mb-8">
          <h1
            className="text-5xl md:text-7xl font-bold mb-2"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            <span className="gold-shimmer">Body</span>
            <span className="text-white/20 mx-2">&amp;</span>
            <span className="gold-shimmer">Sleeves</span>
          </h1>
          <div
            className="h-px w-32 mx-auto my-4"
            style={{ background: 'linear-gradient(90deg, transparent, #c9a84c, transparent)' }}
          />
          <p className="text-white/50 text-sm tracking-widest uppercase">Premium Apparel</p>
        </div>

        {/* New Year Message */}
        <div className="text-center mb-10 max-w-lg">
          <p
            className="text-3xl md:text-4xl font-light mb-3"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Something <span className="gold-shimmer font-bold">New</span> is Coming
          </p>
          <p className="text-white/50 text-sm leading-relaxed">
            We&apos;re ringing in 2027 with something special. Be the first to know when we launch.
          </p>
        </div>

        {/* Signup Form */}
        <div className="w-full max-w-md">
          {status === 'success' ? (
            <div
              className="text-center py-6 px-8 rounded-2xl border border-yellow-400/20"
              style={{ background: 'rgba(201,168,76,0.08)' }}
            >
              <div className="text-3xl mb-3">🎉</div>
              <p className="text-yellow-300 font-medium">{message}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="w-full px-5 py-3.5 rounded-xl text-sm outline-none transition-all"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(201,168,76,0.2)',
                  color: '#f5f0eb',
                }}
                onFocus={e => (e.target.style.borderColor = 'rgba(201,168,76,0.6)')}
                onBlur={e => (e.target.style.borderColor = 'rgba(201,168,76,0.2)')}
              />
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-5 py-3.5 rounded-xl text-sm outline-none transition-all"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(201,168,76,0.2)',
                  color: '#f5f0eb',
                }}
                onFocus={e => (e.target.style.borderColor = 'rgba(201,168,76,0.6)')}
                onBlur={e => (e.target.style.borderColor = 'rgba(201,168,76,0.2)')}
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full py-3.5 rounded-xl text-sm font-medium tracking-widest uppercase transition-all duration-300 disabled:opacity-50"
                style={{
                  background: 'linear-gradient(90deg, #c9a84c, #f5d98b, #c9a84c)',
                  backgroundSize: '200% auto',
                  color: '#0a0a0a',
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundPosition = 'right center')}
                onMouseLeave={e => (e.currentTarget.style.backgroundPosition = 'left center')}
              >
                {status === 'loading' ? 'Joining...' : 'Notify Me'}
              </button>
              {status === 'error' && (
                <p className="text-red-400 text-xs text-center">{message}</p>
              )}
            </form>
          )}
        </div>
      </div>

      {/* Footer */}
      <p className="absolute bottom-6 text-white/20 text-xs tracking-widest" style={{ zIndex: 2 }}>
        © {new Date().getFullYear()} Body &amp; Sleeves — All rights reserved
      </p>
    </main>
  );
}
