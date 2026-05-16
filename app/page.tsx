"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

type Post = {
  id: string
  title: string
  media_url: string
  media_type: string
}

export default function Home() {
  const router = useRouter()
  const [posts, setPosts] = useState<Post[]>([])
  const [isAdmin, setIsAdmin] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)

  useEffect(() => {

  const verified = localStorage.getItem("ageVerified")

  if (!verified) {
    router.push("/18")
  } else {
    fetchPosts()
    checkAdmin()
  }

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
  const checkAdmin = async () => {

    const { data } = await supabase.auth.getUser()

    if (data.user) {
      setIsAdmin(true)
    }
  }
  const deletePost = async (post: Post) => {

    try {

    // Extract file name
    const filePath = post.media_url
      .split("/storage/v1/object/public/media/")[1]

    console.log("Deleting:", filePath)

    // Delete from storage
    const { error: storageError } = await supabase
      .storage
      .from("media")
      .remove([filePath])

    if (storageError) {
      console.error(storageError)
      alert(storageError.message)
      return
    }

    // Delete from database
    const { error: dbError } = await supabase
      .from("posts")
      .delete()
      .eq("id", post.id)

    if (dbError) {
      console.error(dbError)
      alert(dbError.message)
      return
    }

    // Refresh posts
    fetchPosts()

  } catch (err) {
    console.error(err)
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
            onClick={() => setSelectedPost(post)}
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

            <div className="p-3 flex items-center justify-between">

              <h2 className="font-semibold">
                {post.title}
              </h2>

              {isAdmin && (

                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deletePost(post)
                  }}
                  className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded-lg text-sm"
                >
                  Delete
                </button>

              )}

            </div>

          </div>

        ))}

      </section>
        {/* Fullscreen Viewer */}
    {selectedPost && (

      <div
        className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
        onClick={() => setSelectedPost(null)}
      >

        <div
          className="max-w-6xl max-h-full"
          onClick={(e) => e.stopPropagation()}
        >

          {selectedPost.media_type === "image" ? (

            <img
              src={selectedPost.media_url}
              alt={selectedPost.title}
              className="max-h-[90vh] rounded-2xl"
            />

          ) : (

            <video
              src={selectedPost.media_url}
              controls
              autoPlay
              className="max-h-[90vh] rounded-2xl"
            />

          )}

                    <div className="flex items-center justify-between mt-4">

            <h2 className="text-xl font-semibold">
              {selectedPost.title}
            </h2>

            <a
              href={selectedPost.media_url}
              download
              target="_blank"
              className="bg-pink-500 hover:bg-pink-600 transition px-5 py-2 rounded-xl"
            >
              Download
            </a>

          </div>

        </div>

      </div>

    )}
    </main>
  )
}