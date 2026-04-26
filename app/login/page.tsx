// app/login/page.tsx
import { LoginForm } from '@/components/LoginForm'
import { ScaleIllustration } from '@/components/illustrations/ScaleIllustration'

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-md p-8">
        <div className="flex justify-center mb-4">
          <ScaleIllustration size={72} />
        </div>
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">מעקב בריאות</h1>
        <LoginForm />
      </div>
    </main>
  )
}
