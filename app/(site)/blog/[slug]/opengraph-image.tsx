import { getPage, getPost, getPosts, image } from "@/lib/cms"
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og"
import { formatDate } from "@/lib/site"

export const alt = "A story from the Nomeh Unateze Journal"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE
export const revalidate = false // refreshed only by dashboard saves (see lib/cms.ts)

export async function generateStaticParams() {
  const posts = await getPosts()
  return posts.map((x) => ({ slug: x.slug }))
}

export default async function PostOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [data, blogPage] = await Promise.all([getPost(slug), getPage("blog")])
  if (!data) return renderOgImage({ eyebrow: "The Journal", title: "Stories from Nomeh Unateze" })

  const { post } = data
  const date = formatDate(post.publishedAt)
  return renderOgImage({
    eyebrow: `Journal · ${post.tag}`,
    title: post.title,
    subtitle: [post.author, date].filter(Boolean).join(" · "),
    photo: (post.cover ?? image(blogPage, "heroImage"))?.src,
  })
}
