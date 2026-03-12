"use client"

import { Loader2, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { commentSchema } from "@/app/schemas/comment";
import { Field, FieldLabel, FieldError } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { Button, buttonVariants } from "../ui/button";
import { useParams } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import { Preloaded, useMutation, usePreloadedQuery, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import z from "zod";
import { toast } from "sonner";
import { useTransition } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { dateFormatter } from "@/lib/dateFormatter";
import { Separator } from "../ui/separator";
import { preloadQuery } from "convex/nextjs";

// {
//     _id: Id<"comments">;
//     _creationTime: number;
//     postId: Id<"posts">;
//     body: string;
//     authorId: string;
//     authorName: string;
// }[]



export function CommentSection(props:{
    preloadedComments: Preloaded<typeof api.comments.getCommentsByPostId>
}) {

    const params = useParams<{ postId: Id<'posts'> }>();

    //parang ssr
    const comments  = usePreloadedQuery(props.preloadedComments)

    const createComment = useMutation(api.comments.createComment)
    const [isPending, startTransition] = useTransition()

    const form = useForm({
        resolver: zodResolver(commentSchema),
        defaultValues: {
            body: "",
            postId: params.postId
        }
    })

    function onSubmit(data: z.infer<typeof commentSchema>) {
        startTransition(async () => {
            try {
                await createComment(data)
                form.reset()
                toast.success("Comment posted")
            } catch (error) {
                toast.error("Failed to create post")
            }
        })


    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center gap-2 border-b">
                <MessageSquare className="size-5" />
                <h2 className="text-xl font-bold">5 Comments</h2>
            </CardHeader>
            <CardContent>
                <form  onSubmit={form.handleSubmit(onSubmit)}>
                    <Controller name="body" control={form.control} render={({ field, fieldState }) => (
                        <Field className="my-2">
                            <FieldLabel>Content</FieldLabel>
                            <Textarea
                                aria-invalid={fieldState.invalid}
                                placeholder="Leave a comment.."
                                {...field} />
                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    )} />
                <Button
                    className={buttonVariants({
                        className:"w-[100px] bg-blue-500"
                    })}
                    disabled={isPending}>
                    {isPending ? (
                        <>
                            <Loader2 className="size-4 animate-spin">
                            </Loader2>
                        </>
                    ) : <span>SEND</span>}
                </Button>
                </form>

                    <section className="space-y-6 mt-4">
                        {
                            comments?.map((item, index)=>(
                                <div key={item._id} className="flex gap-4">
                                    <Avatar className="size-10">
                                        <AvatarImage src={`https://avatar.vercel.sh/${item.authorName}`} alt={item.authorName}/>
                                        <AvatarFallback>
                                            {item.authorName.slice(0,2).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <p className="font-semibold text-sm">{item.authorName}</p>
                                            <p className="text-muted-foreground text-xs">{dateFormatter(item._creationTime)}</p>
                                        </div>
                                        <p>{item.body}</p>
                                        {index !== (comments.length)-1 &&
                                        <Separator/>
                                        }
                                    </div>
                                    

                                </div>
                            ))
                        }
                    </section>
            </CardContent>
        </Card>
    )
}