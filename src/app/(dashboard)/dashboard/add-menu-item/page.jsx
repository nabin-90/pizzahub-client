
"use client";

import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  Pizza,
  ImagePlus,
  X,
  Upload,
  Loader2,
  MapPin,
  Tag,
  CheckCircle2,
} from "lucide-react";

import { getTokenFromClient } from "@/app/lib/getTokenFromClient";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const categories = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

const MAX_IMAGES = 4;
const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3 MB

export default function AddMenuItemPage() {
  const [formData, setFormData] = useState({
    itemName: "",
    category: "",
    description: "",
    price: "",
    location: "",
  });

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);

  // Create image previews and clean them up
  useEffect(() => {
    const urls = images.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [images]);

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Select image files
  const handleImageChange = (event) => {
    const selectedFiles = Array.from(
      event.target.files || []
    );

    if (images.length + selectedFiles.length > MAX_IMAGES) {
      toast.error(
        `You can upload a maximum of ${MAX_IMAGES} images.`
      );

      event.target.value = "";
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    const validFiles = [];

    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        toast.error(
          `${file.name}: Only JPG, PNG and WEBP are allowed.`
        );
        continue;
      }

      if (file.size > MAX_FILE_SIZE || file.size === 0) {
        toast.error(
          `${file.name}: Maximum image size is 3 MB.`
        );
        continue;
      }

      validFiles.push(file);
    }

    setImages((previous) => [
      ...previous,
      ...validFiles,
    ]);

    // Allow selecting the same file again
    event.target.value = "";
  };

  // Remove selected image
  const removeImage = (indexToRemove) => {
    setImages((previous) =>
      previous.filter(
        (_, index) => index !== indexToRemove
      )
    );
  };

  // Submit menu item
  const handleSubmit = async (event) => {
    event.preventDefault();

    // Frontend validation
    if (
      formData.itemName.trim().length < 2 ||
      formData.itemName.trim().length > 100
    ) {
      toast.error(
        "Item name must be between 2 and 100 characters."
      );
      return;
    }

    if (!categories.includes(formData.category)) {
      toast.error("Please select a valid category.");
      return;
    }

    if (
      formData.description.trim().length < 10 ||
      formData.description.trim().length > 2000
    ) {
      toast.error(
        "Description must be between 10 and 2000 characters."
      );
      return;
    }

    if (
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) <= 0
    ) {
      toast.error("Please enter a valid price.");
      return;
    }

    if (
      formData.location.trim().length < 2 ||
      formData.location.trim().length > 120
    ) {
      toast.error("Please enter a valid restaurant location.");
      return;
    }

    if (images.length === 0) {
      toast.error("Please upload at least one menu image.");
      return;
    }

    setLoading(true);

    const toastId = toast.loading(
      "Uploading images to ImgBB..."
    );

    try {
      // 1. Get authenticated Vendor JWT
      const token = await getTokenFromClient();

      // 2. Upload each image through Next.js API Route
      const imageUrls = await Promise.all(
        images.map(async (image) => {
          const imageForm = new FormData();

          imageForm.append("image", image);

          const response = await fetch(
            "/api/upload-image",
            {
              method: "POST",
              body: imageForm,
            }
          );

          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error(
              result.message ||
                `Failed to upload ${image.name}.`
            );
          }

          return result.imageUrl;
        })
      );

      // 3. Upload completed, save menu information
      toast.loading("Saving menu item...", {
        id: toastId,
      });

      const response = await fetch(
        `${API_URL}/menu-items`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            itemName: formData.itemName.trim(),
            category: formData.category,
            description: formData.description.trim(),
            price: Number(formData.price),
            location: formData.location.trim(),
            images: imageUrls,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to create menu item."
        );
      }

      // 4. Success notification
      toast.success(result.message, {
        id: toastId,
        duration: 5000,
      });

      // 5. Reset form
      setFormData({
        itemName: "",
        category: "",
        description: "",
        price: "",
        location: "",
      });

      setImages([]);
    } catch (error) {
      console.error(
        "Menu item submission error:",
        error
      );

      toast.error(
        error.message ||
          "Something went wrong. Please try again.",
        {
          id: toastId,
          duration: 5000,
        }
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#29231f",
            color: "#f6efe3",
            border: "1px solid #e8b95f",
            borderRadius: "10px",
            fontSize: "14px",
          },
        }}
      />

      {/* Page Heading */}
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-wider text-tomato">
          Vendor Workspace
        </p>

        <h1 className="mt-2 text-3xl font-extrabold text-espresso">
          Add Menu Item
        </h1>

        <p className="mt-2 text-sm leading-7 text-muted">
          Add a delicious item to your restaurant menu.
          Your submission will be reviewed by an admin
          before it appears publicly.
        </p>
      </div>

      {/* Plan Information */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-latte-deep bg-burnt-soft p-4">
        <Pizza className="mt-0.5 h-5 w-5 shrink-0 text-tomato" />

        <div>
          <p className="font-bold text-espresso">
            Free and Premium Vendor Plans
          </p>

          <p className="mt-1 text-sm leading-6 text-cocoa">
            Free vendors can have up to 3 approved active
            menu items. Premium vendors can publish
            unlimited active items.
          </p>
        </div>
      </div>

      {/* Add Menu Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-7 rounded-2xl border border-latte bg-parchment p-5 shadow-sm sm:p-8"
      >
        {/* Menu Information */}
        <section>
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-tomato-soft text-tomato">
              <Pizza className="h-5 w-5" />
            </span>

            <div>
              <h2 className="font-bold text-espresso">
                Menu Information
              </h2>

              <p className="text-xs text-muted">
                Provide the basic details of your item.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Item Name */}
            <div className="sm:col-span-2">
              <label
                htmlFor="itemName"
                className="mb-2 block text-sm font-semibold text-cocoa"
              >
                Item Name *
              </label>

              <input
                id="itemName"
                name="itemName"
                type="text"
                value={formData.itemName}
                onChange={handleChange}
                minLength={2}
                maxLength={100}
                required
                placeholder="e.g. Classic Margherita Pizza"
                className="w-full rounded-xl border border-latte px-4 py-3 text-sm text-espresso outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato-mist"
              />
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="category"
                className="mb-2 block text-sm font-semibold text-cocoa"
              >
                Category *
              </label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-latte bg-parchment px-4 py-3 text-sm text-espresso outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato-mist"
              >
                <option value="">
                  Select a category
                </option>

                {categories.map((category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div>
              <label
                htmlFor="price"
                className="mb-2 block text-sm font-semibold text-cocoa"
              >
                Price (BDT) *
              </label>

              <input
                id="price"
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                required
                placeholder="e.g. 550"
                className="w-full rounded-xl border border-latte px-4 py-3 text-sm text-espresso outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato-mist"
              />
            </div>

            {/* Location */}
            <div className="sm:col-span-2">
              <label
                htmlFor="location"
                className="mb-2 block text-sm font-semibold text-cocoa"
              >
                Restaurant Location *
              </label>

              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-light" />

                <input
                  id="location"
                  name="location"
                  type="text"
                  value={formData.location}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={120}
                  required
                  placeholder="e.g. Dhanmondi, Dhaka"
                  className="w-full rounded-xl border border-latte py-3 pl-11 pr-4 text-sm text-espresso outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato-mist"
                />
              </div>
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-cocoa"
              >
                Description *
              </label>

              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                minLength={10}
                maxLength={2000}
                rows={5}
                required
                placeholder="Describe the ingredients, taste and special features of your pizza..."
                className="w-full resize-y rounded-xl border border-latte px-4 py-3 text-sm leading-6 text-espresso outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato-mist"
              />

              <p className="mt-1 text-right text-xs text-muted-light">
                {formData.description.length}/2000
              </p>
            </div>
          </div>
        </section>

        <div className="border-t border-latte" />

        {/* Image Upload */}
        <section>
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-tomato-soft text-tomato">
              <ImagePlus className="h-5 w-5" />
            </span>

            <div>
              <h2 className="font-bold text-espresso">
                Menu Images
              </h2>

              <p className="text-xs text-muted">
                Upload up to 4 images of your menu item.
              </p>
            </div>
          </div>

          <label
            htmlFor="images"
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-latte-deep bg-cream px-5 py-10 text-center transition hover:border-tomato-light hover:bg-tomato-soft/40"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-parchment text-tomato shadow-sm">
              <Upload className="h-7 w-7" />
            </span>

            <span className="mt-4 font-bold text-espresso">
              Choose menu images
            </span>

            <span className="mt-2 text-sm text-muted">
              JPG, PNG or WEBP · Maximum 3 MB each
            </span>

            <span className="mt-1 text-xs text-muted-light">
              {images.length}/{MAX_IMAGES} images selected
            </span>
          </label>

          <input
            id="images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImageChange}
            className="sr-only"
          />

          {/* Image Previews */}
          {previews.length > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {previews.map((preview, index) => (
                <div
                  key={`${preview}-${index}`}
                  className="relative overflow-hidden rounded-xl border border-latte bg-burnt-soft"
                >
                  <img
                    src={preview}
                    alt={`Selected menu image ${index + 1}`}
                    className="h-32 w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    aria-label={`Remove image ${index + 1}`}
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-parchment text-tomato shadow transition hover:bg-tomato-soft"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <p className="truncate px-2 py-2 text-xs text-cocoa">
                    {images[index]?.name}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Approval Notice */}
        <div className="flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />

          <div>
            <p className="font-semibold text-green-900">
              Admin Approval Required
            </p>

            <p className="mt-1 text-sm leading-6 text-green-800">
              Your menu item will be saved with Pending
              status. It will become visible to customers
              only after admin approval.
            </p>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-tomato px-6 py-4 font-bold text-white shadow-lg shadow-tomato/20 transition hover:bg-tomato-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Uploading and submitting...
            </>
          ) : (
            <>
              <Tag className="h-5 w-5" />
              Submit Menu Item
            </>
          )}
        </button>
      </form>
    </div>
  );
}
