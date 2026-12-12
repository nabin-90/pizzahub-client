
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  MapPin,
  ImageIcon,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Edit,
  Trash2,
  Power,
  X,
} from "lucide-react";
import { getTokenFromClient } from "@/app/lib/getTokenFromClient";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const MAX_IMAGES = 4;
const MAX_FILE_SIZE = 3 * 1024 * 1024;

const categories = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

const statusStyles = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  inactive: "bg-gray-100 text-gray-700",
};

const statusIcons = {
  pending: Clock3,
  approved: CheckCircle2,
  rejected: XCircle,
  inactive: AlertCircle,
};

const initialForm = {
  itemName: "",
  category: categories[0],
  description: "",
  price: "",
  location: "",
  images: [],
};

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function MyMenuItemsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState("");
  const [filter, setFilter] = useState("all");

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const [confirmDeleteId, setConfirmDeleteId] = useState("");

  const fetchMyItems = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      
      const token = await getTokenFromClient();

      const response = await fetch(`${API_URL}/vendor/menu-items`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load your menu items."
        );
      }

      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMyItems();
  }, [fetchMyItems]);

  const openEditModal = (item) => {
    setEditingItem(item);

    setFormData({
      itemName: item.itemName || "",
      category: item.category || categories[0],
      description: item.description || "",
      price: String(item.price ?? ""),
      location: item.location || "",
      images: Array.isArray(item.images)
        ? item.images
        : item.image
          ? [item.image]
          : [],
    });

    setSelectedFiles([]);
    setError("");
    setSuccessMessage("");
  };

  const closeEditModal = () => {
    setEditingItem(null);
    setFormData(initialForm);
    setSelectedFiles([]);
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files || []);

    if (files.length > MAX_IMAGES) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      event.target.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) =>
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > MAX_FILE_SIZE
    );

    if (invalidFile) {
      setError("Images must be JPG, PNG or WEBP and maximum 3 MB each.");
      event.target.value = "";
      return;
    }

    setError("");
    setSelectedFiles(files);
  };

  // Upload replacement images through the Next.js API route
  const uploadImages = async () => {
    if (selectedFiles.length === 0) {
      return formData.images;
    }

    if (selectedFiles.length < 1 || selectedFiles.length > MAX_IMAGES) {
      throw new Error("Please select 1 to 4 images.");
    }

    const uploadedUrls = await Promise.all(
      selectedFiles.map(async (file) => {
        const uploadForm = new FormData();
        uploadForm.append("image", file);

        const response = await fetch("/api/upload-image", {
          method: "POST",
          body: uploadForm,
        });

        const data = await response.json();

        if (!response.ok || !data.imageUrl) {
          throw new Error(
            data.message || "Image upload failed."
          );
        }

        return data.imageUrl;
      })
    );

    return uploadedUrls;
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editingItem) return;

    try {
      setActionId(editingItem._id);
      setError("");
      setSuccessMessage("");

      if (
        typeof formData.itemName !== "string" ||
        formData.itemName.trim().length < 2 ||
        formData.itemName.trim().length > 100
      ) {
        throw new Error("Item name must be between 2 and 100 characters.");
      }

      if (
        !formData.description.trim() ||
        formData.description.trim().length < 10
      ) {
        throw new Error("Description must contain at least 10 characters.");
      }

      if (!Number.isFinite(Number(formData.price)) || Number(formData.price) <= 0) {
        throw new Error("Please enter a valid price.");
      }

      if (!formData.location.trim()) {
        throw new Error("Please enter a location.");
      }

      const imageUrls = await uploadImages();

      if (!imageUrls.length || imageUrls.length > MAX_IMAGES) {
        throw new Error("Please provide 1 to 4 images.");
      }

      const token = await getTokenFromClient();

      const response = await fetch(
        `${API_URL}/vendor/menu-items/${editingItem._id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update menu item.");
      }

      setSuccessMessage(
        data.message || "Menu item updated successfully."
      );

      closeEditModal();
      await fetchMyItems(true);
    } catch (err) {
      setError(err.message || "Failed to update menu item.");
    } finally {
      setActionId("");
    }
  };

  const handleAvailability = async (item) => {
    try {
      setActionId(item._id);
      setError("");
      setSuccessMessage("");

      const token = await getTokenFromClient();
      const available = item.status === "inactive";

      const response = await fetch(
        `${API_URL}/vendor/menu-items/${item._id}/availability`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ available }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update availability."
        );
      }

      setSuccessMessage(data.message);
      await fetchMyItems(true);
    } catch (err) {
      setError(err.message || "Failed to update availability.");
    } finally {
      setActionId("");
    }
  };

  const handleDelete = async (itemId) => {
    try {
      setActionId(itemId);
      setError("");
      setSuccessMessage("");

      const token = await getTokenFromClient();

      const response = await fetch(
        `${API_URL}/vendor/menu-items/${itemId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete menu item.");
      }

      setSuccessMessage(data.message);
      setConfirmDeleteId("");
      await fetchMyItems(true);
    } catch (err) {
      setError(err.message || "Failed to delete menu item.");
    } finally {
      setActionId("");
    }
  };

  const counts = {
    all: items.length,
    pending: items.filter((item) => item.status === "pending").length,
    approved: items.filter((item) => item.status === "approved").length,
    rejected: items.filter((item) => item.status === "rejected").length,
    inactive: items.filter((item) => item.status === "inactive").length,
  };

  const filters = [
    { label: "All Items", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
    { label: "Inactive", value: "inactive" },
  ];

  const filteredItems =
    filter === "all"
      ? items
      : items.filter((item) => item.status === filter);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold text-red-600">
            Vendor Dashboard
          </p>

          <h1 className="text-2xl font-bold text-[#2b1c16] sm:text-3xl">
            My Menu Items
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your menu items, availability and approval status.
          </p>
        </div>

        <button
          onClick={() => fetchMyItems(true)}
          disabled={loading || refreshing || Boolean(actionId)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Items", value: counts.all },
          { label: "Pending", value: counts.pending },
          { label: "Approved", value: counts.approved },
          { label: "Rejected", value: counts.rejected },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="mt-2 text-2xl font-bold text-[#2b1c16]">
              {loading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              filter === item.value
                ? "bg-red-600 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:border-red-300"
            }`}
          >
            {item.label}
            {!loading && (
              <span className="ml-2 opacity-80">
                {counts[item.value]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Feedback */}
      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {successMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((number) => (
            <div
              key={number}
              className="animate-pulse overflow-hidden rounded-2xl border bg-white"
            >
              <div className="h-48 bg-gray-100" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-2/3 rounded bg-gray-100" />
                <div className="h-4 w-full rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredItems.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <ImageIcon size={35} className="mx-auto mb-4 text-orange-500" />

          <h2 className="text-lg font-bold text-[#2b1c16]">
            {items.length === 0
              ? "You haven't added any menu items yet"
              : "No items in this category"}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {items.length === 0
              ? "Add your first menu item to get started."
              : "Try another status filter."}
          </p>
        </div>
      )}

      {/* Menu Item Cards */}
      {!loading && filteredItems.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => {
            const status = item.status || "pending";
            const StatusIcon = statusIcons[status] || AlertCircle;
            const imageUrl = item.images?.[0] || item.imageUrl || "";
            const isProcessing = actionId === item._id;

            return (
              <article
                key={item._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative h-52 bg-gray-100">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={item.itemName || "Menu item"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      <ImageIcon size={40} />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      statusStyles[status] || statusStyles.pending
                    }`}
                  >
                    <StatusIcon size={14} />
                    {status}
                  </span>
                </div>

                <div className="space-y-4 p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg font-bold text-[#2b1c16]">
                        {item.itemName || "Untitled Menu Item"}
                      </h2>

                      <span className="shrink-0 font-bold text-red-600">
                        ৳{Number(item.price || 0).toLocaleString("en-BD")}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-gray-500">
                      {item.category || "Uncategorized"}
                    </p>
                  </div>

                  <p className="line-clamp-3 text-sm leading-6 text-gray-600">
                    {item.description || "No description available."}
                  </p>

                  <div className="space-y-2 border-t border-gray-100 pt-3 text-sm text-gray-500">
                    <p className="flex items-center gap-2">
                      <MapPin size={15} />
                      {item.location || "Location not provided"}
                    </p>

                    <p>Submitted: {formatDate(item.createdAt)}</p>

                    {item.reviewedAt && (
                      <p>Reviewed: {formatDate(item.reviewedAt)}</p>
                    )}
                  </div>

                  {/* Status Information */}
                  {status === "pending" && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                      Waiting for Admin approval.
                    </div>
                  )}

                  {status === "approved" && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                      Your item is approved and available on the public menu.
                    </div>
                  )}

                  {status === "rejected" && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <p className="font-semibold">Admin feedback:</p>
                      <p className="mt-1">
                        {item.rejectionReason ||
                          "No rejection reason was provided."}
                      </p>
                    </div>
                  )}

                  {status === "inactive" && (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-600">
                      This item is currently unavailable.
                    </div>
                  )}

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2 border-t border-gray-100 pt-4">
                    <button
                      onClick={() => openEditModal(item)}
                      disabled={Boolean(actionId)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:text-red-600 disabled:opacity-50"
                    >
                      <Edit size={16} />
                      Edit
                    </button>

                    {["approved", "inactive"].includes(status) ? (
                      <button
                        onClick={() => handleAvailability(item)}
                        disabled={Boolean(actionId)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-orange-300 hover:text-orange-600 disabled:opacity-50"
                      >
                        <Power size={16} />
                        {status === "approved" ? "Deactivate" : "Activate"}
                      </button>
                    ) : (
                      <button
                        disabled
                        title="Availability can be managed after approval"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-100 px-3 py-2.5 text-sm font-semibold text-gray-300"
                      >
                        <Power size={16} />
                        Availability
                      </button>
                    )}
                  </div>

                  {/* Delete Confirmation */}
                  {confirmDeleteId === item._id ? (
                    <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-3">
                      <p className="text-sm text-red-700">
                        Are you sure you want to delete this item? Items with order history cannot be deleted.
                      </p>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleDelete(item._id)}
                          disabled={Boolean(actionId)}
                          className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          {isProcessing ? "Deleting..." : "Confirm Delete"}
                        </button>

                        <button
                          onClick={() => setConfirmDeleteId("")}
                          disabled={Boolean(actionId)}
                          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(item._id)}
                      disabled={Boolean(actionId)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                      Delete Item
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-[#2b1c16]">
                  Edit Menu Item
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Updated items must be approved again by Admin.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={Boolean(actionId)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Item Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={formData.itemName}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      itemName: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      category: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-red-400"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  value={formData.description}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-red-400"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Price (৳)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={formData.price}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        price: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-red-400"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={formData.location}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        location: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-red-400"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Current Images
                </label>

                <div className="flex flex-wrap gap-2">
                  {formData.images.map((image, index) => (
                    <img
                      key={`${image}-${index}`}
                      src={image}
                      alt={`Current image ${index + 1}`}
                      className="h-16 w-16 rounded-lg border border-gray-200 object-cover"
                    />
                  ))}
                </div>

                <label className="block text-sm font-semibold text-gray-700">
                  Replace Images (Optional)
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileChange}
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm"
                />

                <p className="text-xs leading-5 text-gray-500">
                  Select 1 to 4 new images to replace all existing images.
                  Each file must be JPG, PNG or WEBP and no larger than 3 MB.
                  Leave this empty to keep the current images.
                </p>

                {selectedFiles.length > 0 && (
                  <p className="text-sm font-medium text-green-700">
                    {selectedFiles.length} new image(s) selected.
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={Boolean(actionId)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={Boolean(actionId)}
                  className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionId === editingItem._id
                    ? "Saving Changes..."
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
