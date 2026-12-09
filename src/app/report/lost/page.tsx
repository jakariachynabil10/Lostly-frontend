"use client";

import React, { useState } from "react";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../context/AuthContext";
import { api } from "../../../lib/api";
import { usePageTitle } from "../../../lib/use-page-title";
import { getFriendlyRestrictedActionMessage } from "../../../lib/trust-api";
import { Category } from "../../../types";
import {
  PlusCircle,
  Upload,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ImageIcon,
} from "lucide-react";

export default function ReportLostPage() {
  usePageTitle("Report Lost Item | Lostly");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, trustStatus, loading: authLoading } = useAuth();
  const isTrustRestricted = trustStatus === "FRAUD";

  const [itemName, setItemName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brand, setBrand] = useState("");
  const [color, setColor] = useState("");
  const [description, setDescription] = useState("");
  const [identifyingFeatures, setIdentifyingFeatures] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [approximateTime, setApproximateTime] = useState("");
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ id: string; matches: number } | null>(null);

  // Fetch categories
  const { data: categories } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/categories");
      return res.data?.data;
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      router.push("/login?redirect=/report/lost");
      return;
    }

    if (isTrustRestricted) {
      setError("Your account cannot create reports while this restriction is in place.");
      return;
    }

    if (!categoryId) {
      setError("Please select a valid item category.");
      return;
    }

    setIsSubmitting(true);

    try {
      let uploadedImageUrl: string | null = null;

      // Upload image first if selected
      if (selectedFile) {
        setIsUploading(true);
        const formData = new FormData();
        formData.append("image", selectedFile);
        const uploadRes = await api.post("/reports/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (uploadRes.data?.success) {
          uploadedImageUrl = uploadRes.data.data.imageUrl;
        }
        setIsUploading(false);
      }

      // Create lost report
      const payload = {
        type: "LOST",
        categoryId,
        itemName,
        brand: brand || null,
        color: color || null,
        description,
        identifyingFeatures: identifyingFeatures || null,
        location,
        date,
        approximateTime: approximateTime || null,
        imageUrl: uploadedImageUrl,
      };

      const res = await api.post("/reports", payload);

      if (res.data?.success) {
        const createdReport = res.data.data;
        const matchesCount = res.data.matchesFound || 0;
        await queryClient.invalidateQueries();
        router.refresh();
        setSuccessInfo({ id: createdReport.id, matches: matchesCount });
      }
    } catch (err: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message
        : undefined;
      setError(
        getFriendlyRestrictedActionMessage(err, "reports") ||
          message ||
          "Failed to submit lost item report. Please check fields."
      );
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Sign in required</h2>
        <p className="text-xs text-slate-500">
          You need an active Lostly account to file a lost report and monitor matching alerts.
        </p>
        <button
          onClick={() => router.push("/login?redirect=/report/lost")}
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700"
        >
          Sign In to Continue
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex min-h-9 items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-800">
          <PlusCircle aria-hidden="true" className="h-4 w-4 text-rose-700" />
          Report a lost item
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Report a lost item
        </h1>
        <p className="max-w-[68ch] text-sm leading-6 text-slate-600">
          Share the item details that can help someone identify it. Lostly checks new and existing reports for possible matches.
        </p>
      </div>

      {/* Success Modal / Banner */}
      {successInfo && (
        <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Report submitted
              </h3>
              <p className="text-sm leading-6 text-slate-700">
                {successInfo.matches > 0
                  ? `Lostly found ${successInfo.matches} possible match${successInfo.matches === 1 ? "" : "es"} for this report.`
                  : "Lostly will check this report against new found items."}
              </p>
            </div>
          </div>
          <button
            onClick={() => router.push(`/lost-items/${successInfo.id}`)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            <span>View report and matches</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div id="lost-report-error" role="alert" aria-live="polite" className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isTrustRestricted && (
        <p role="status" className="rounded-xl border border-hairline bg-white p-4 text-sm text-harbor">
          Your account cannot create reports while this restriction is in place.
        </p>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-5 sm:p-7 rounded-xl border border-hairline space-y-6"
      >
        <fieldset
          disabled={isTrustRestricted}
          className="min-w-0 space-y-6 border-0 p-0 disabled:opacity-60"
        >
        {/* Section 1: Basic info */}
        <div className="space-y-4">
          <h2 className="border-b border-slate-200 pb-2 text-base font-semibold text-slate-900">
            1. Item details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="lost-item-name" className="mb-1.5 block text-sm font-semibold text-slate-800">
                Item name <span className="text-rose-700">*</span>
              </label>
              <input
                id="lost-item-name"
                aria-describedby={error ? "lost-report-error" : undefined}
                type="text"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g. Space Grey MacBook Air 13''"
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="lost-category" className="mb-1.5 block text-sm font-semibold text-slate-800">
                Category <span className="text-rose-700">*</span>
              </label>
              <select
                id="lost-category"
                aria-describedby={error ? "lost-report-error" : undefined}
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <option value="">Select a category</option>
                {categories?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="lost-brand" className="mb-1.5 block text-sm font-semibold text-slate-800">
                Brand or manufacturer
              </label>
              <input
                id="lost-brand"
                aria-describedby={error ? "lost-report-error" : undefined}
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Apple, Sony, Nike, Samsonite"
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="lost-color" className="mb-1.5 block text-sm font-semibold text-slate-800">
                Main color
              </label>
              <input
                id="lost-color"
                aria-describedby={error ? "lost-report-error" : undefined}
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. Matte Black, Navy Blue, Silver"
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Time and Location */}
        <div className="space-y-4">
          <h2 className="border-b border-slate-200 pb-2 text-base font-semibold text-slate-900">
            2. When and where
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label htmlFor="lost-date" className="mb-1.5 block text-sm font-semibold text-slate-800">
                Date lost <span className="text-rose-700">*</span>
              </label>
              <input
                id="lost-date"
                aria-describedby={error ? "lost-report-error" : undefined}
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="lost-time" className="mb-1.5 block text-sm font-semibold text-slate-800">
                Approximate time
              </label>
              <input
                id="lost-time"
                aria-describedby={error ? "lost-report-error" : undefined}
                type="text"
                value={approximateTime}
                onChange={(e) => setApproximateTime(e.target.value)}
                placeholder="e.g. 2:30 PM or Morning"
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="lost-location" className="mb-1.5 block text-sm font-semibold text-slate-800">
                Location lost <span className="text-rose-700">*</span>
              </label>
              <input
                id="lost-location"
                aria-describedby={error ? "lost-report-error" : undefined}
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Central Library 2nd Floor"
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Description & Identifying Features */}
        <div className="space-y-4">
          <h2 className="border-b border-slate-200 pb-2 text-base font-semibold text-slate-900">
            3. Description and identifying features
          </h2>

          <div>
            <label htmlFor="lost-description" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Description <span className="text-rose-700">*</span>
            </label>
            <textarea
              id="lost-description"
              aria-describedby={error ? "lost-report-error" : undefined}
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the condition, contents, stickers, or circumstances..."
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600"
            />
          </div>

          <div>
            <label htmlFor="lost-features" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Identifying features
            </label>
            <textarea
              id="lost-features"
              aria-describedby={error ? "lost-report-error" : undefined}
              rows={2}
              value={identifyingFeatures}
              onChange={(e) => setIdentifyingFeatures(e.target.value)}
              placeholder="e.g. Scratch on top left lid, sticker of React logo, initials 'JD' inside sleeve"
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600"
            />
          </div>
        </div>

        {/* Section 4: Photo upload */}
        <div className="space-y-4">
          <h2 className="border-b border-slate-200 pb-2 text-base font-semibold text-slate-900">
            4. Add a photo
          </h2>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <label htmlFor="lost-photo" className="relative flex min-h-44 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-6 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50 focus-within:ring-2 focus-within:ring-indigo-600 sm:w-1/2">
              <Upload className="w-8 h-8 text-slate-400 mb-2" />
              <span className="text-sm font-semibold text-slate-800">
                Choose a photo
              </span>
              <span className="mt-1 text-xs text-slate-600">
                PNG, JPG, or WebP. Max 5 MB.
              </span>
              <input
                id="lost-photo"
                aria-describedby={error ? "lost-report-error" : undefined}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>

            {imagePreview ? (
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:w-1/2">
                <Image
                  src={imagePreview}
                  alt={`${itemName || "Item"} photo preview`}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  unoptimized
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400 sm:w-1/2">
                <ImageIcon className="w-12 h-12" />
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="sticky bottom-0 z-20 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:opacity-50 sm:static"
        >
          {isSubmitting || isUploading ? (
            <span>Submitting lost report...</span>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Submit lost report</span>
            </>
          )}
        </button>
        </fieldset>
      </form>
    </div>
  );
}
