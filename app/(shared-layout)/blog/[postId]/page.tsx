import { buttonVariants } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { fetchQuery, preloadQuery } from "convex/nextjs";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { dateFormatter } from "@/lib/dateFormatter";
import { Separator } from "@/components/ui/separator";
import { CommentSection } from "@/components/web/CommentSection";
import { Metadata } from "next";
import PostPresence from "@/components/web/PostPresence";
import { getToken } from "@/lib/auth-server";
import { redirect } from "next/navigation";


interface PostIdRouteProps {
    params: Promise<{
        postId: Id<'posts'>
    }>
}

export async function generateMetadata({params}:PostIdRouteProps):Promise<Metadata> {
    const {postId}= await params
    const post = await fetchQuery(api.post.getPostById, {postId: postId})

    if(!post){
        return {
            title:"Post not found",
        }
    }
    return {
        title:post.title,
        description: post.body
    }
}

export default async function PostIdRoute({ params }: PostIdRouteProps) {

    return (
        <div className="max-w-3xl mx-auto py-8 px-4 animate-in fade-in 
        duration-500 relative">
            <Link className={buttonVariants({ variant: 'ghost', className:"mb-4" })} href="/blog">
                <ArrowLeft />
                Back To Blog
            </Link>
            <Suspense fallback={
                <PostSkeleton />
            }>
                <BlogContent params={params}/>
            </Suspense>
        </div>
    )
}

function PostSkeleton() {
    return (
        <Skeleton className="relative w-full h-[400px] mb-8 rounded-xl overflow-hidden shadow-sm">

        </Skeleton>
    )
}

async function BlogContent({ params }:PostIdRouteProps) {
    const { postId } = await params
    const token = await getToken()
    const user = await fetchQuery(api.presence.getUserId,{},{token})
    if(!user)redirect("/auth/log-in")

    const [post, preloadedComments] = await Promise.all([
        await fetchQuery(api.post.getPostById, {
        postId: postId
    }),
    await preloadQuery(api.comments.getCommentsByPostId,{
            postId:postId
        })
    ])
    


    if (!post) return (
        <div>
            <h1 className="text-4xl font-semibold">Nothing is in here!</h1>
        </div>
    )
    return (
        <>
        <div className="relative w-full h-[400px] mb-8 rounded-xl overflow-hidden shadow-sm">
            <Image
                src={post?.imageUrl ?? "https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?q=80&w=773&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"}
                alt={post.title}
                className="object-cover hover:scale-105 transition-transform" 
                fill/>
        </div>
        <div className="space-y-4 flex flex-col">
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
                {post.title}
            </h1>
            <div className="flex-row">
            <p>Posted on: {dateFormatter(post._creationTime)}</p>
            {
                user && <PostPresence roomId={post._id} userId={user}/>
            }
            
            </div>

        </div>
        <Separator className="my-8"/>
        <p className="text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap">{post.body}</p>
        <Separator className="my-8"/>
        <CommentSection preloadedComments={preloadedComments}/>
        </>
    )
}