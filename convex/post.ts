import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./betterAuth/auth";
import { Id } from "./_generated/dataModel";




export const createPost = mutation(
    {args:{title:v.string(),body:v.string(),imageStorageId:v.optional(v.id("_storage"))},
            handler:async (ctx, args)=>{
            const user = await authComponent.safeGetAuthUser(ctx)
            if(!user)throw new ConvexError("Not authenticated")

            const blogArticle = await ctx.db.insert('posts',{
                    body:args.body,
                    title:args.title,
                    authorId:user._id,
                    imageStorageId:args.imageStorageId
            })
            return blogArticle;
        }
    }
)

export const generateImageUploadUrl = mutation({
  args:{},
  handler:async (ctx)=>{
    const user = await authComponent.safeGetAuthUser(ctx);
    if(!user)throw new ConvexError("Not authenticated");
    return await ctx.storage.generateUploadUrl();
  }
})

export const getPost = query({
  args: { },
  handler: async (ctx) => {
    const posts = await ctx.db
      .query("posts")
      .order("desc")
      .take(20);
  
    return Promise.all(
      posts.map(async (blog) => ({
        ...blog,
        imageUrl: blog.imageStorageId ? await ctx.storage.getUrl(blog.imageStorageId) : null
      }))
    );

  },
});

export const getPostById=query({
  args:{
    postId:v.id("posts")
  },
  handler: async(ctx,args)=>{
    const post =await ctx.db.get("posts", args.postId)
    if(!post)return
    const imageUrl = post.imageStorageId ? await ctx.storage.getUrl(post.imageStorageId) : null
    return {
      ...post,
      imageUrl:imageUrl
    }
  }
})