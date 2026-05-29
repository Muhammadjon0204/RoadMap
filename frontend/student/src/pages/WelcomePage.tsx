import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

const STAR_COUNT = 120

export default function WelcomePage() {
  const navigate = useNavigate()

  useEffect(() => {
    if (localStorage.getItem('welcomeSeen') === 'true') {
      navigate('/galaxy', { replace: true })
    }
  }, [navigate])

  const stars = useMemo(
    () =>
      Array.from({ length: STAR_COUNT }, (_, i) => ({
        id: i,
        top:      `${Math.random() * 100}%`,
        left:     `${Math.random() * 100}%`,
        size:     Math.random() * 2 + 0.5,
        opacity:  Math.random() * 0.5 + 0.1,
        delay:    `${Math.random() * 5}s`,
        duration: `${Math.random() * 3 + 2}s`,
      })),
    []
  )

  function handleStart() {
    localStorage.setItem('welcomeSeen', 'true')
    navigate('/galaxy')
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: '#070818' }}
    >
      {/* Stars */}
      <div className="fixed inset-0 pointer-events-none">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white"
            style={{
              top:      star.top,
              left:     star.left,
              width:    `${star.size}px`,
              height:   `${star.size}px`,
              opacity:  star.opacity,
              animation: `twinkle ${star.duration} ${star.delay} infinite`,
            }}
          />
        ))}
      </div>

      {/* Glow blobs */}
      <div
        className="fixed pointer-events-none"
        style={{
          width: 600, height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-2xl">
        {/* Logo planet */}
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-8"
          style={{
            background: 'linear-gradient(135deg, #4f46e5, #7e22ce)',
            boxShadow: '0 0 60px rgba(99,102,241,0.4)',
          }}
        >
          C#
        </div>

        <h1
          className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight"
          style={{ textShadow: '0 0 40px rgba(129,140,248,0.4)' }}
        >
          Добро пожаловать<br />
          <span style={{ color: '#818CF8' }}>в галактику знаний</span>
        </h1>

        <p className="text-lg mb-3" style={{ color: 'rgba(255,255,255,0.45)' }}>
          Твой путь C# разработчика начинается здесь
        </p>
        <p className="text-sm mb-12" style={{ color: 'rgba(255,255,255,0.25)' }}>
          Каждая тема — планета. Изучай, открывай новые миры, становись разработчиком.
        </p>

        {/* Stats row */}
        <div className="flex gap-8 mb-12">
          {[
            { value: '10+', label: 'тем' },
            { value: '5',   label: 'фаз' },
            { value: '∞',   label: 'возможностей' },
          ].map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-2xl font-bold" style={{ color: '#818CF8' }}>{value}</div>
              <div className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>{label}</div>
            </div>
          ))}
        </div>

        <button
          onClick={handleStart}
          className="px-8 py-3.5 rounded-xl text-white font-semibold text-base transition-all hover:scale-105 active:scale-95"
          style={{
            background: 'linear-gradient(135deg, #4f46e5, #7e22ce)',
            boxShadow: '0 0 30px rgba(99,102,241,0.35)',
          }}
        >
          Начать путешествие →
        </button>
      </div>
    </div>
  )
}
