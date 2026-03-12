


"use server"

import z, { success } from "zod"
import { postSchema } from "./schemas/blog"
import {fetchMutation} from "convex/nextjs"
import { api } from "@/convex/_generated/api"
import { redirect } from "next/navigation"
import { getToken } from "@/lib/auth-server"
import { error } from "console"
import { Id } from "@/convex/_generated/dataModel"
import { revalidatePath } from "next/cache"


// export async function createBlogFunction(values: z.infer<typeof postSchema>) {
//     const parsed = postSchema.safeParse(values)    
//     if(!parsed.success){
//         throw new Error("something went wrong")
//     }
//     const token = await getToken();
//     try {
//         const imageUrl = await fetchMutation(api.post.generateImageUploadUrl,
//             {},
//             {token}
//         )

//         const uploadResult = await fetch(imageUrl,{
//             method:'POST',
//             headers:{"Content-Type":parsed.data.image.type},
//             body:parsed.data?.image
//         })

//         if(!uploadResult.ok){
//             return {
//                 error:"Failed to upload image"
//             }
//         }

//         const {storageId} = await uploadResult.json()

//         const result = await fetchMutation(
//         api.post.createPost,{
//             body:parsed.data?.content || "",
//             title:parsed.data?.title || "",
//             imageStorageId:storageId
//         },
//         {token})

//         return {
//             success:true
//         }

//     } catch (error) {
//         return {
//             success: false,
//             error:"Failed to create post"
//         }
//     }

//     //I'm gonna use router.push in my route instead
//     // return redirect("/")
// }
export async function createBlogFunction(values: z.infer<typeof postSchema>) {
    const parsed = postSchema.safeParse(values)    
    if(!parsed.success){
        return { success: false, error: "Validation failed" }
    }

    const token = await getToken();
    let storageId: Id<"_storage"> | undefined = undefined; //

    try {
        if (parsed.data.image) {
            const uploadUrl = await fetchMutation(api.post.generateImageUploadUrl, {}, {token})

            const uploadResult = await fetch(uploadUrl, {
                method: 'POST',
                // Now safe because we checked if image exists
                headers: { "Content-Type": parsed.data.image.type },
                body: parsed.data.image
            })

            if (!uploadResult.ok) {
                return { success: false, error: "Failed to upload image" }
            }

            const json = await uploadResult.json()
            storageId = json.storageId
        }

        await fetchMutation(
            api.post.createPost, {
                body: parsed.data.content,
                title: parsed.data.title,
                imageStorageId: storageId 
            },
            {token}
        )
        revalidatePath('/blog')
        return { success: true }

    } catch (err) {
        console.error(err)
        return { success: false, error: "Failed to create post" }
    }
}