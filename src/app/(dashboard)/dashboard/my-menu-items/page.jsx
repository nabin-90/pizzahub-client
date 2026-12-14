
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
  pending: "bg-saffron-mist text-saffron-dark",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-tomato-mist text-tomato-dark",
  inactive: "bg-sand text-cocoa",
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
          <p className="mb-2 text-sm font-semibold text-tomato">
            Vendor Dashboard
          </p>

          <h1 className="text-2xl font-bold text-espresso sm:text-3xl">
            My Menu Items
          </h1>

          <p className="mt-2 text-sm text-muted">
            Manage your menu items, availability and approval status.
          </p>
        </div>

        <button
          onClick={() => fetchMyItems(true)}
          disabled={loading || refreshing || Boolean(actionId)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-latte bg-parchment px-4 py-2.5 text-sm font-semibold text-cocoa transition hover:bg-cream disabled:opacity-50"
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
            className="rounded-2xl border border-sand bg-parchment p-4 shadow-sm"
          >
            <p className="text-sm text-muted">{stat.label}</p>
            <p className="mt-2 text-2xl font-bold text-espresso">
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
                ? "bg-tomato text-white"
                : "border border-latte bg-parchment text-cocoa hover:border-tomato-light"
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
          className="rounded-xl border border-tomato-line bg-tomato-soft px-4 py-3 text-sm text-tomato-dark"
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
              className="animate-pulse overflow-hidden rounded-2xl border bg-parchment"
            >
              <div className="h-48 bg-sand" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-2/3 rounded bg-sand" />
                <div className="h-4 w-full rounded bg-sand" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredItems.length === 0 && (
        <div className="rounded-2xl border border-dashed border-latte-deep bg-parchment px-6 py-16 text-center">
          <ImageIcon size={35} className="mx-auto mb-4 text-burnt" />

          <h2 className="text-lg font-bold text-espresso">
            {items.length === 0
              ? "You haven't added any menu items yet"
              : "No items in this category"}
          </h2>

          <p className="mt-2 text-sm text-muted">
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
                className="overflow-hidden rounded-2xl border border-sand bg-parchment shadow-sm transition hover:shadow-md"
              >
                <div className="relative h-52 bg-sand">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={item.itemName || "Menu item"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-light">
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
                      <h2 className="text-lg font-bold text-espresso">
                        {item.itemName || "Untitled Menu Item"}
                      </h2>

                      <span className="shrink-0 font-bold text-tomato">
                        ৳{Number(item.price || 0).toLocaleString("en-BD")}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-muted">
                      {item.category || "Uncategorized"}
                    </p>
                  </div>

                  <p className="line-clamp-3 text-sm leading-6 text-cocoa">
                    {item.description || "No description available."}
                  </p>

                  <div className="space-y-2 border-t border-sand pt-3 text-sm text-muted">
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
                    <div className="rounded-xl border border-saffron-line bg-saffron-soft p-3 text-sm text-saffron-dark">
                      Waiting for Admin approval.
                    </div>
                  )}

                  {status === "approved" && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                      Your item is approved and available on the public menu.
                    </div>
                  )}

                  {status === "rejected" && (
                    <div className="rounded-xl border border-tomato-line bg-tomato-soft p-3 text-sm text-tomato-dark">
                      <p className="font-semibold">Admin feedback:</p>
                      <p className="mt-1">
                        {item.rejectionReason ||
                          "No rejection reason was provided."}
                      </p>
                    </div>
                  )}

                  {status === "inactive" && (
                    <div className="rounded-xl border border-latte bg-cream p-3 text-sm text-cocoa">
                      This item is currently unavailable.
                    </div>
                  )}

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2 border-t border-sand pt-4">
                    <button
                      onClick={() => openEditModal(item)}
                      disabled={Boolean(actionId)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-latte px-3 py-2.5 text-sm font-semibold text-cocoa transition hover:border-tomato-light hover:text-tomato disabled:opacity-50"
                    >
                      <Edit size={16} />
                      Edit
                    </button>

                    {["approved", "inactive"].includes(status) ? (
                      <button
                        onClick={() => handleAvailability(item)}
                        disabled={Boolean(actionId)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-latte px-3 py-2.5 text-sm font-semibold text-cocoa transition hover:border-burnt-light hover:text-burnt-dark disabled:opacity-50"
                      >
                        <Power size={16} />
                        {status === "approved" ? "Deactivate" : "Activate"}
                      </button>
                    ) : (
                      <button
                        disabled
                        title="Availability can be managed after approval"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-sand px-3 py-2.5 text-sm font-semibold text-latte-deep"
                      >
                        <Power size={16} />
                        Availability
                      </button>
                    )}
                  </div>

                  {/* Delete Confirmation */}
                  {confirmDeleteId === item._id ? (
                    <div className="space-y-3 rounded-xl border border-tomato-line bg-tomato-soft p-3">
                      <p className="text-sm text-tomato-dark">
                        Are you sure you want to delete this item? Items with order history cannot be deleted.
                      </p>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleDelete(item._id)}
                          disabled={Boolean(actionId)}
                          className="rounded-lg bg-tomato px-3 py-2 text-sm font-semibold text-white hover:bg-tomato-dark disabled:opacity-50"
                        >
                          {isProcessing ? "Deleting..." : "Confirm Delete"}
                        </button>

                        <button
                          onClick={() => setConfirmDeleteId("")}
                          disabled={Boolean(actionId)}
                          className="rounded-lg border border-latte bg-parchment px-3 py-2 text-sm font-semibold text-cocoa"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(item._id)}
                      disabled={Boolean(actionId)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-tomato-line px-3 py-2.5 text-sm font-semibold text-tomato transition hover:bg-tomato-soft disabled:opacity-50"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-espresso/60 p-4 backdrop-blur-[2px]">
          <div className="my-auto w-full max-w-2xl rounded-xl border-t-[3px] border-saffron bg-parchment shadow-xl">
            <div className="flex items-center justify-between border-b border-sand p-5">
              <div>
                <h2 className="text-xl font-bold text-espresso">
                  Edit Menu Item
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Updated items must be approved again by Admin.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={Boolean(actionId)}
                className="rounded-lg p-2 text-muted hover:bg-sand"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-cocoa">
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
                  className="w-full rounded-xl border border-latte px-4 py-3 outline-none focus:border-tomato-mid focus:ring-2 focus:ring-tomato-mist"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-cocoa">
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
                  className="w-full rounded-xl border border-latte bg-parchment px-4 py-3 outline-none focus:border-tomato-mid"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-cocoa">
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
                  className="w-full resize-y rounded-xl border border-latte px-4 py-3 outline-none focus:border-tomato-mid"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-cocoa">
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
                    className="w-full rounded-xl border border-latte px-4 py-3 outline-none focus:border-tomato-mid"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-cocoa">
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
                    className="w-full rounded-xl border border-latte px-4 py-3 outline-none focus:border-tomato-mid"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-cocoa">
                  Current Images
                </label>

                <div className="flex flex-wrap gap-2">
                  {formData.images.map((image, index) => (
                    <img
                      key={`${image}-${index}`}
                      src={image}
                      alt={`Current image ${index + 1}`}
                      className="h-16 w-16 rounded-lg border border-latte object-cover"
                    />
                  ))}
                </div>

                <label className="block text-sm font-semibold text-cocoa">
                  Replace Images (Optional)
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileChange}
                  className="w-full rounded-xl border border-latte p-3 text-sm"
                />

                <p className="text-xs leading-5 text-muted">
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

              <div className="flex flex-col-reverse gap-3 border-t border-sand pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={Boolean(actionId)}
                  className="rounded-xl border border-latte px-5 py-3 text-sm font-semibold text-cocoa hover:bg-cream"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={Boolean(actionId)}
                  className="rounded-xl bg-tomato px-5 py-3 text-sm font-semibold text-white transition hover:bg-tomato-dark disabled:cursor-not-allowed disabled:opacity-50"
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
