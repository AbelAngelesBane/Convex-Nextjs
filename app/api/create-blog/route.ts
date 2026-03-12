import { NextResponse } from "next/server"

export async function POST(){
    console.log("HELLOW FROM SERVER")

    return NextResponse.json({success: true})
}