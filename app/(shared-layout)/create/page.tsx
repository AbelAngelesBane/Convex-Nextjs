"use client"
import { createBlogFunction } from "@/app/actions";
import { postSchema } from "@/app/schemas/blog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/convex/_generated/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "convex/react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";


export default function CreateRoute() {
    // const mutation = useMutation(api.post.createPost)
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const form = useForm({
        resolver: zodResolver(postSchema),
        defaultValues: {
            content: "",
            title: "",
            image:undefined
        }
    })
    function onSubmit(values: z.infer<typeof postSchema>) {
        startTransition(async () => {
            // try {
            //    await mutation({
            //     body: values.content,
            //     title: values.title
            // }) 
            // toast.success("Post created successfully")
            // router.push("/")
            // } catch (error) {
            // toast.error("Something went wrong")    
            // }
                //server actions 
               const response =  await createBlogFunction(values)
               if (response.success === true){
                toast.success("Post created successfully")
                form.reset()
                router.refresh()
                router.push("/")
                
               }
               else{
                toast.error("Something went wrong")    
               }
                // // route handler way
                // await fetch("/api/create-blog",{
                //     method:"POST"
                // })
            
        })

    }

    return (
        <div className="py-12 ">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Create post</h1>
                <p className="text-xl text-muted-foreground pt-4">Create your own blog article</p>
            </div>
            <Card className="w-full max-w-xl mx-auto">
                <CardHeader>
                    <CardTitle>Create Blog Article</CardTitle>
                    <CardDescription>Write an article</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <FieldGroup className="gap-y-4">
                            <Controller name="title" control={form.control} render={({ field, fieldState }) => (
                                <Field>
                                    <FieldLabel>Title</FieldLabel>
                                    <Input aria-invalid={fieldState.invalid} placeholder="Title" type="text" {...field} />
                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )} />
                            <Controller name="content" control={form.control} render={({ field, fieldState }) => (
                                <Field>
                                    <FieldLabel>Content</FieldLabel>
                                    <Textarea aria-invalid={fieldState.invalid} placeholder="Start writing.."  {...field} />
                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )} />
                            <Controller name="image" control={form.control} render={({ field, fieldState }) => (
                                <Field>
                                    <FieldLabel>Image</FieldLabel>
                                    <Input 
                                        aria-invalid={fieldState.invalid} 
                                        placeholder="Start writing.."  
                                        type="file"
                                        accept="image/*"
                                        onChange={(event)=>{
                                            const file = event.target.files?.[0]
                                            field.onChange(file)
                                        }} />
                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )} />
                            <Button
                                disabled={isPending}>
                                {isPending ? (
                                    <>
                                        <Loader2 className="size-4 animate-spin">

                                        </Loader2>
                                    </>
                                ) : <span>Create post</span>}
                            </Button>
                        </FieldGroup>
                    </form>

                </CardContent>
            </Card>
        </div>

    )
}