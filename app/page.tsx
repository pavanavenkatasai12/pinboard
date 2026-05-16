"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

type Post = {
  id: string
  title: string
  media_url: string
  media_type: string
}

export default function Home() {

  const [posts, setPosts] = useState<Post[]>([])

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {

    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false })

    if (!error && data) {
      setPosts(data)
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-zinc-800">

        <h1 className="text-3xl font-bold text-pink-500">
          PinBoard
        </h1>

        <a
          href="/admin"
          className="bg-pink-500 hover:bg-pink-600 transition px-5 py-2 rounded-xl"
        >
          Upload
        </a>

      </nav>

      {/* Feed */}
      <section className="columns-2 md:columns-3 lg:columns-4 gap-4 p-4 space-y-4">

        {posts.map((post) => (

          <div
            key={post.id}
            className="break-inside-avoid bg-zinc-900 rounded-2xl overflow-hidden hover:scale-[1.02] transition"
          >

            {post.media_type === "image" ? (

              <img
                src={post.media_url}
                alt={post.title}
                className="w-full object-cover"
              />

            ) : (

              <video
                src={post.media_url}
                controls
                className="w-full"
              />

            )}

            <div className="p-3">

              <h2 className="font-semibold">
                {post.title}
              </h2>

            </div>

          </div>

        ))}

      </section>

    </main>
  )
}