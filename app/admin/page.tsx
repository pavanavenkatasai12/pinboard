"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

export default function AdminPage() {

  const router = useRouter()

  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {

    const { data } = await supabase.auth.getUser()

    if (!data.user) {
      router.push("/login")
    }
  }

  const uploadPost = async () => {

    if (!file) return

    setLoading(true)

    const fileName = `${Date.now()}-${file.name}`

    // Upload file to storage
    const { error: storageError } = await supabase
      .storage
      .from("media")
      .upload(fileName, file)

    if (storageError) {
      alert(storageError.message)
      setLoading(false)
      return
    }

    // Get public URL
    const { data } = supabase
      .storage
      .from("media")
      .getPublicUrl(fileName)

    // Save in database
    const { error: dbError } = await supabase
      .from("posts")
      .insert({
        title,
        media_url: data.publicUrl,
        media_type: file.type.startsWith("video")
          ? "video"
          : "image"
      })

    if (dbError) {
      alert(dbError.message)
    } else {
      alert("Upload successful!")
      setTitle("")
      setFile(null)
    }

    setLoading(false)
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white p-10">

      <div className="max-w-xl mx-auto bg-zinc-900 p-8 rounded-3xl">

        <h1 className="text-4xl font-bold mb-8 text-pink-500">
          PinBoard Admin
        </h1>

        <input
          type="text"
          placeholder="Post title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full p-4 rounded-xl bg-zinc-800 mb-4 outline-none"
        />

        <input
          type="file"
          accept="image/*,video/*"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              setFile(e.target.files[0])
            }
          }}
          className="w-full p-4 rounded-xl bg-zinc-800 mb-6"
        />

        <button
          onClick={uploadPost}
          disabled={loading}
          className="w-full bg-pink-500 hover:bg-pink-600 transition p-4 rounded-xl font-semibold"
        >
          {loading ? "Uploading..." : "Upload Post"}
        </button>

      </div>

    </main>
  )
}