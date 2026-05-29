export function LoadingScreen() {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-10"
      style={{ background: '#070818' }}
    >
      {/* Animated planet */}
      <div className="relative flex items-center justify-center" style={{ width: 100, height: 100 }}>
        {/* Planet body */}
        <div
          className="animate-spin"
          style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #4f46e5 0%, #7e22ce 60%, #312e81 100%)',
            boxShadow: '0 0 40px rgba(99,102,241,0.5), 0 0 80px rgba(99,102,241,0.2)',
            animationDuration: '4s',
          }}
        />
        {/* Orbital ring */}
        <div
          style={{
            position: 'absolute',
            width: 120,
            height: 120,
            borderRadius: '50%',
            border: '2px solid rgba(129,140,248,0.5)',
            animation: 'orbitRing 3s linear infinite',
          }}
        />
        {/* Small moon */}
        <div
          style={{
            position: 'absolute',
            width: 12,
            height: 12,
            borderRadius: '50%',
            background: '#818CF8',
            boxShadow: '0 0 8px rgba(129,140,248,0.8)',
            top: 4,
            left: '50%',
            transform: 'translateX(-50%)',
            animation: 'orbitRing 3s linear infinite',
            transformOrigin: '0 56px',
          }}
        />
      </div>

      {/* Text */}
      <div className="flex flex-col items-center gap-2">
        <p
          className="text-sm font-medium"
          style={{
            color: 'rgba(255,255,255,0.5)',
            animation: 'blink 1.6s ease-in-out infinite',
            letterSpacing: '0.05em',
          }}
        >
          Загружаем галактику...
        </p>
        <div className="flex gap-1.5">
          {[0, 0.2, 0.4].map((delay) => (
            <div
              key={delay}
              className="w-1.5 h-1.5 rounded-full"
              style={{
                background: '#6366F1',
                animation: `blink 1.2s ${delay}s ease-in-out infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
