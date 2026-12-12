
import { NextResponse } from "next/server";
import { auth } from "@/app/lib/auth";


const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3 MB

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function POST(request) {
  try {
    // 1. Validate request origin
    const origin = request.headers.get("origin");
    const configuredURL = process.env.BETTER_AUTH_URL;

    if (!configuredURL) {
      throw new Error("BETTER_AUTH_URL is not configured.");
    }

    const appOrigin = new URL(configuredURL).origin;

    if (origin !== appOrigin) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request origin.",
        },
        { status: 403 }
      );
    }

    // 2. Verify Better Auth session
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Please sign in first.",
        },
        { status: 401 }
      );
    }

    // 3. Only Vendor can upload menu images
    if (
      String(session.user.role || "").toLowerCase() !== "vendor"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Only vendors can upload menu images.",
        },
        { status: 403 }
      );
    }

    if (session.user.isBlocked === true) {
      return NextResponse.json(
        {
          success: false,
          message: "Your account has been blocked.",
        },
        { status: 403 }
      );
    }

    // 4. Read selected image
    const formData = await request.formData();
    const image = formData.get("image");

    if (
      !image ||
      typeof image === "string" ||
      typeof image.arrayBuffer !== "function"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select an image file.",
        },
        { status: 400 }
      );
    }

    // 5. Validate file type
    if (!ALLOWED_TYPES.includes(image.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only JPG, PNG and WEBP images are allowed.",
        },
        { status: 400 }
      );
    }

    // 6. Validate file size
    if (image.size <= 0 || image.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "Image size must be between 1 byte and 3 MB.",
        },
        { status: 400 }
      );
    }

    // 7. Get server-side ImgBB API key
    const apiKey = process.env.IMGBB_API_KEY;

    if (!apiKey) {
      console.error("IMGBB_API_KEY is missing.");

      return NextResponse.json(
        {
          success: false,
          message: "Image upload service is not configured.",
        },
        { status: 500 }
      );
    }

    // 8. Convert image to Base64
    const buffer = Buffer.from(await image.arrayBuffer());
    const base64Image = buffer.toString("base64");

    // 9. Prepare ImgBB upload request
    const uploadData = new FormData();

    uploadData.append("image", base64Image);

    const safeName = image.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9-_]/g, "-")
      .slice(0, 80);

    uploadData.append("name", safeName || "pizzahub-menu");

    // 10. Upload to ImgBB
    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: uploadData,
        cache: "no-store",
        signal: AbortSignal.timeout(30000),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success || !result.data?.url) {
      console.error(
        "ImgBB upload failed:",
        result.error?.message || "Unknown error"
      );

      return NextResponse.json(
        {
          success: false,
          message: "ImgBB upload failed. Please try again.",
        },
        { status: 502 }
      );
    }

    // 11. Return uploaded image URL
    return NextResponse.json({
      success: true,
      message: "Image uploaded successfully.",
      imageUrl: result.data.url,
    });
  } catch (error) {
    console.error("Image upload error:", error.message);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong during image upload.",
      },
      { status: 500 }
    );
  }
}
