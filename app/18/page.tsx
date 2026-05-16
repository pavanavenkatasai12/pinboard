"use client"

import { useRouter } from "next/navigation"

export default function AgeWarningPage() {

  const router = useRouter()

  const enterSite = () => {

    localStorage.setItem("ageVerified", "true")

    router.push("/")
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center p-6">

      <div className="max-w-xl bg-zinc-900 p-10 rounded-3xl text-center">

        <h1 className="text-5xl font-bold text-red-500 mb-6">
          18+ Warning
        </h1>

        <p className="text-zinc-300 text-lg leading-8 mb-8">
          This website contains adult-oriented content intended only for
          viewers aged 18 or older.

          By entering, you confirm that:
          <br /><br />
          • You are at least 18 years old
          <br />
          • Adult content is legal in your location
          <br />
          • You wish to continue voluntarily
        </p>

        <div className="flex gap-4 justify-center">

          <button
            onClick={enterSite}
            className="bg-red-500 hover:bg-red-600 transition px-8 py-4 rounded-2xl font-semibold"
          >
            Enter Site
          </button>

          <a
            href="https://google.com"
            className="bg-zinc-700 hover:bg-zinc-600 transition px-8 py-4 rounded-2xl font-semibold"
          >
            Leave
          </a>

        </div>

      </div>
    </main>
  )
}