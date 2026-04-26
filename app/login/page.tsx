import { LoginForm } from '@/components/LoginForm'
import { ScaleIllustration } from '@/components/illustrations/ScaleIllustration'

export default function LoginPage() {
  return (
    <main className="min-h-screen flex flex-col bg-white">
      {/* Top illustration area */}
      <div className="flex-1 flex items-center justify-center bg-pink-50 relative overflow-hidden">
        <div className="w-56 h-56 rounded-full bg-pink-200 flex items-center justify-center">
          <ScaleIllustration size={96} />
        </div>
      </div>

      {/* Bottom form area */}
      <div className="bg-white rounded-t-3xl px-8 pt-8 pb-12 shadow-2xl">
        <h1 className="text-3xl font-black text-gray-900 mb-1">שלום! 👋</h1>
        <p className="text-gray-400 text-sm mb-8">התחבר כדי לעקוב אחרי הבריאות שלך</p>
        <LoginForm />
      </div>
    </main>
  )
}
