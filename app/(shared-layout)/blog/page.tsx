
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/convex/_generated/api"
import { fetchQuery } from "convex/nextjs"
import { useQuery } from "convex/react"
import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"




export const metadata:Metadata={
    title: 'Blog by Abel',
    description: "Abel's work of fiction",
    category:'Fiction novels'
}
export default function BlogPage(){
    // const data = useQuery(api.post.getPost)

    
    return (
        <div className="py-12">
        <div className="text-center pb-12">
            <h1 className="text-4xl font-extrabold tracking-tight">Our Thoughts</h1>
            <p className="pt-4 max-w-2xl mx-auto text-xl text-muted-foreground">Follow the hottest and latest tea🍵 from our team</p>
        </div>
        <Suspense fallback={
            <SkeletonLoadingUi/>
        }>
            <LoadBlog/>
        </Suspense>
        
        </div>
    )
}

async function LoadBlog(){
    'use cache'
    const data = await fetchQuery(api.post.getPost)

    return (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data?.map((post)=>(
                <Card key={post._id} className="pt-0 justify-center">
                    {/* Fill image only works on relative */}
                    {post.imageUrl != undefined &&
                    <div className="relative h-48 w-full overflow-hidden">
                        
                        <Image 
                            key={post.imageUrl}
                            className="rounded-t-lg object-cover"
                            src={post.imageUrl} 
                            alt={post.title}
                            fill 
                            />
                         
                         
                    </div>}
                    <CardContent>
                        <Link href={`/blog/${post._id}`}>
                        <h1 className="text-2xl font-bold hover:text-accent">{post.title}</h1>
                        </Link>
                        <p className="text-muted-foreground line-clamp-3">{post.body}</p>
                    </CardContent>
                    <CardFooter>
                        <Link className={buttonVariants({
                            className:"w-full"                            
                        })} href={`/blog/${post._id}`}>
                        Read more</Link>
                    </CardFooter>
                </Card>
        )
            )}
        </div>
    )
}

function SkeletonLoadingUi(){

    return (
        <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-3">
            {
                [...Array(6)].map((_,index)=>(
                    <div className="flex flex-col space-y-3" key={index}>
                        <Skeleton className="h-48 w-full rounded-xl"/>
                        <div className="space-y-2 flex flex-col">
                            <Skeleton className="h-6 w-3/4"/>
                            <Skeleton className="h-4 w-full"/>
                            <Skeleton className="h-4 w-2/3"/>
                        </div>
                    </div>
                  ))   
                
            }
        </div>
    )
}