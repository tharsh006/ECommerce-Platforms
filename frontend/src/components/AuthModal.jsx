export default function AuthModal({ isRegister, setIsRegister, authForm, setAuthForm, authError, handleAuth, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold">{isRegister ? 'Create Account' : 'Sign In'}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">✕</button>
        </div>
        {authError && <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded">{authError}</p>}
        <form onSubmit={handleAuth} className="space-y-3">
          {isRegister && (
            <input required placeholder="Full Name" value={authForm.fullName} onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
          )}
          <input required type="email" placeholder="Email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
          <input required type="password" placeholder="Password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
          <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 cursor-pointer">
            {isRegister ? 'Register' : 'Login'}
          </button>
        </form>
        {!isRegister && (
          <div className="flex gap-2 text-[11px]">
            <button type="button" onClick={() => setAuthForm({ fullName: '', email: 'aarav@example.com', password: 'pass123' })} className="flex-1 py-1.5 bg-slate-100 rounded hover:bg-slate-200 cursor-pointer">
              Demo Customer
            </button>
            <button type="button" onClick={() => setAuthForm({ fullName: '', email: 'admin@store.com', password: 'admin123' })} className="flex-1 py-1.5 bg-amber-50 text-amber-800 rounded hover:bg-amber-100 cursor-pointer">
              Demo Admin
            </button>
          </div>
        )}
        <p className="text-xs text-center text-slate-500">
          {isRegister ? 'Already have an account?' : 'New customer?'}{' '}
          <button type="button" onClick={() => setIsRegister(!isRegister)} className="text-indigo-600 font-semibold cursor-pointer">
            {isRegister ? 'Sign In' : 'Create Account'}
          </button>
        </p>
      </div>
    </div>
  );
}
