import { type NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/conn";
import Admin from "@/lib/models/Admin";
import { createNewUser, refreshPhotos, saveSelfie } from "@/lib/aws/services";

export async function GET() {
  try {
    await connectDB();
    const admins = await Admin.find({});
    return NextResponse.json(admins);
  } catch (error) {
    console.error("Error fetching admins: ", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    const { name, email, password, phone, location } = body;
    const existingAdmin = await Admin.find({ email });
    if (existingAdmin.length > 0) {
      console.log("Admin already exists with this email");
      return NextResponse.json({ emailRegistered: true }, { status: 400 });
    }

    const newAdmin = new Admin({
      name,
      email,
      password,
      phone,
      location
    });

    await newAdmin.save();
    console.log("Admin created successfully");
    return NextResponse.json({ accountCreated: true }, { status: 201 });
  } catch (error) {
    console.error("Error creating admin: ", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
