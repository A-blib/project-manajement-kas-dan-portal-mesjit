"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { defaultPortalContent } from "@/data/portal";
import { canPerformAction } from "@system-mosque/auth/rbac";
import { fetchPortalContent, savePortalContent } from "@/lib/portalContent";

const tabs = [
  { id: "hero", label: "Hero Section" },
  { id: "homepage", label: "Homepage" },
  { id: "banner", label: "Banner" },
  { id: "footer", label: "Footer" },
  { id: "mosqueInfo", label: "Informasi Masjid" },
];

export default function PortalManagementPanel({ currentUser }) {
  const [activeTab, setActiveTab] = useState("hero");
  const [content, setContent] = useState(defaultPortalContent);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState("");
  const [status, setStatus] = useState("");
  const canManagePortal = canPerformAction(currentUser?.role, "manage-portal");

  useEffect(() => {
    let isMounted = true;

    fetchPortalContent().then((nextContent) => {
      if (isMounted) {
        setContent(nextContent);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  function updateSection(section, field, value) {
    setContent((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [field]: value,
      },
    }));
    setStatus("");
  }

  function updateQuickStat(index, field, value) {
    setContent((current) => ({
      ...current,
      homepage: {
        ...current.homepage,
        quickStats: current.homepage.quickStats.map((stat, statIndex) =>
          statIndex === index ? { ...stat, [field]: value } : stat,
        ),
      },
    }));
    setStatus("");
  }

  async function uploadImage(section, field, file) {
    if (!file) {
      return;
    }

    if (!canManagePortal) {
      setStatus("Role kamu tidak memiliki izin untuk upload gambar portal.");
      return;
    }

    const uploadKey = `${section}.${field}`;
    setUploadingField(uploadKey);
    setStatus("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", section);

      const response = await fetch("/api/uploads/portal-image", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal upload gambar.");
      }

      updateSection(section, field, result.publicUrl);
      setStatus("Gambar berhasil diupload. Klik simpan untuk publish.");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setUploadingField("");
    }
  }

  async function handleSave() {
    if (!canManagePortal) {
      setStatus("Role kamu tidak memiliki izin untuk menyimpan perubahan portal.");
      return;
    }

    setIsSaving(true);
    setStatus("");

    try {
      const result = await savePortalContent(content);
      setStatus(
        result.warning ||
          "Perubahan portal berhasil disimpan ke backend Supabase.",
      );
    } catch (error) {
      setStatus(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleReset() {
    if (!canManagePortal) {
      setStatus("Role kamu tidak memiliki izin untuk reset konten portal.");
      return;
    }

    setContent(defaultPortalContent);
    setStatus("Konten dikembalikan ke default. Klik simpan untuk menyimpan.");
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-white bg-white p-6 shadow-xl shadow-slate-950/5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="section-eyebrow">Portal Management</p>
            <h2 className="mt-3 font-heading text-3xl font-bold">
              Edit portal masjid tanpa coding.
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-600">
              Setiap perubahan yang disimpan akan langsung dibaca oleh landing
              page portal di browser ini.
            </p>
            {!canManagePortal ? (
              <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-700">
                Role kamu hanya bisa melihat halaman ini. Edit portal dibatasi
                sesuai hak akses.
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-center text-sm font-bold text-slate-700 hover:border-[#065f46] hover:text-[#065f46]"
            >
              Lihat Portal
            </Link>
            <button
              onClick={handleReset}
              disabled={!canManagePortal}
              className="rounded-full border border-red-100 bg-red-50 px-5 py-3 text-sm font-bold text-red-600"
            >
              Reset Default
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || !canManagePortal}
              className="rounded-full bg-[#065f46] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/20"
            >
              {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </div>

        {status ? (
          <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-[#065f46]">
            {status}
          </p>
        ) : null}

        <div className="mt-8 flex gap-2 overflow-x-auto rounded-3xl bg-slate-50 p-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap rounded-2xl px-4 py-2.5 text-sm font-bold ${
                activeTab === tab.id
                  ? "bg-[#065f46] text-white shadow-md shadow-emerald-900/15"
                  : "text-slate-600 hover:bg-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2rem] border border-white bg-white p-6 shadow-xl shadow-slate-950/5">
          {activeTab === "hero" ? (
            <HeroEditor
              content={content}
              uploadingField={uploadingField}
              disabled={!canManagePortal}
              onChange={updateSection}
              onUpload={uploadImage}
            />
          ) : null}
          {activeTab === "homepage" ? (
            <HomepageEditor
              content={content}
              disabled={!canManagePortal}
              onChange={updateQuickStat}
            />
          ) : null}
          {activeTab === "banner" ? (
            <BannerEditor
              content={content}
              disabled={!canManagePortal}
              onChange={updateSection}
            />
          ) : null}
          {activeTab === "footer" ? (
            <FooterEditor
              content={content}
              disabled={!canManagePortal}
              onChange={updateSection}
            />
          ) : null}
          {activeTab === "mosqueInfo" ? (
            <MosqueInfoEditor
              content={content}
              uploadingField={uploadingField}
              disabled={!canManagePortal}
              onChange={updateSection}
              onUpload={uploadImage}
            />
          ) : null}
        </div>

        <PortalPreview content={content} />
      </div>
    </section>
  );
}

function HeroEditor({ content, uploadingField, disabled, onChange, onUpload }) {
  const hero = content.hero;

  return (
    <EditorGroup
      title="Hero Section"
      description="Atur teks utama, tombol, gambar, dan highlight di bagian hero."
    >
      <TextInput
        label="Eyebrow"
        value={hero.eyebrow}
        disabled={disabled}
        onChange={(value) => onChange("hero", "eyebrow", value)}
      />
      <TextArea
        label="Judul Utama"
        value={hero.title}
        disabled={disabled}
        onChange={(value) => onChange("hero", "title", value)}
      />
      <TextArea
        label="Subtitle"
        value={hero.subtitle}
        disabled={disabled}
        onChange={(value) => onChange("hero", "subtitle", value)}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <TextInput
          label="Tombol Utama"
          value={hero.primaryButton}
          disabled={disabled}
          onChange={(value) => onChange("hero", "primaryButton", value)}
        />
        <TextInput
          label="Tombol Kedua"
          value={hero.secondaryButton}
          disabled={disabled}
          onChange={(value) => onChange("hero", "secondaryButton", value)}
        />
      </div>
      <ImageUploadField
        label="Gambar Hero"
        helper="Pilih file dari perangkat. File akan diupload ke Supabase Storage."
        value={hero.image}
        isUploading={uploadingField === "hero.image"}
        disabled={disabled}
        onUpload={(file) => onUpload("hero", "image", file)}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <TextInput
          label="Label Highlight"
          value={hero.highlightLabel}
          disabled={disabled}
          onChange={(value) => onChange("hero", "highlightLabel", value)}
        />
        <TextInput
          label="Teks Highlight"
          value={hero.highlightText}
          disabled={disabled}
          onChange={(value) => onChange("hero", "highlightText", value)}
        />
      </div>
    </EditorGroup>
  );
}

function HomepageEditor({ content, disabled, onChange }) {
  return (
    <EditorGroup
      title="Homepage"
      description="Ubah isi quick info card yang tampil di bawah hero."
    >
      <div className="grid gap-4">
        {content.homepage.quickStats.map((stat, index) => (
          <div
            key={stat.icon}
            className="rounded-3xl border border-slate-100 bg-slate-50 p-4"
          >
            <p className="mb-3 text-sm font-bold text-[#065f46]">
              Quick Card {index + 1}
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              <TextInput
                label="Label"
                value={stat.label}
                disabled={disabled}
                onChange={(value) => onChange(index, "label", value)}
              />
              <TextInput
                label="Value"
                value={stat.value}
                disabled={disabled}
                onChange={(value) => onChange(index, "value", value)}
              />
              <TextInput
                label="Catatan"
                value={stat.note}
                disabled={disabled}
                onChange={(value) => onChange(index, "note", value)}
              />
            </div>
          </div>
        ))}
      </div>
    </EditorGroup>
  );
}

function BannerEditor({ content, disabled, onChange }) {
  const banner = content.banner;

  return (
    <EditorGroup
      title="Banner"
      description="Atur banner informasi yang muncul setelah hero section."
    >
      <label className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-sm font-bold text-slate-700">
        <input
          type="checkbox"
          checked={banner.enabled}
          disabled={disabled}
          onChange={(event) =>
            onChange("banner", "enabled", event.target.checked)
          }
          className="h-5 w-5 accent-[#065f46]"
        />
        Tampilkan banner di portal
      </label>
      <TextInput
        label="Judul Banner"
        value={banner.title}
        disabled={disabled}
        onChange={(value) => onChange("banner", "title", value)}
      />
      <TextArea
        label="Deskripsi Banner"
        value={banner.description}
        disabled={disabled}
        onChange={(value) => onChange("banner", "description", value)}
      />
      <TextInput
        label="Teks Tombol"
        value={banner.actionText}
        disabled={disabled}
        onChange={(value) => onChange("banner", "actionText", value)}
      />
    </EditorGroup>
  );
}

function FooterEditor({ content, disabled, onChange }) {
  const footer = content.footer;

  return (
    <EditorGroup
      title="Footer"
      description="Perbarui informasi kontak, alamat, sosial media, maps, dan copyright."
    >
      <TextInput
        label="Nama Masjid"
        value={footer.title}
        disabled={disabled}
        onChange={(value) => onChange("footer", "title", value)}
      />
      <TextArea
        label="Deskripsi"
        value={footer.description}
        disabled={disabled}
        onChange={(value) => onChange("footer", "description", value)}
      />
      <TextInput
        label="Alamat"
        value={footer.address}
        disabled={disabled}
        onChange={(value) => onChange("footer", "address", value)}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <TextInput
          label="Nomor Kontak"
          value={footer.phone}
          disabled={disabled}
          onChange={(value) => onChange("footer", "phone", value)}
        />
        <TextInput
          label="Sosial Media"
          value={footer.social}
          disabled={disabled}
          onChange={(value) => onChange("footer", "social", value)}
        />
      </div>
      <TextInput
        label="Label Maps"
        value={footer.mapLabel}
        disabled={disabled}
        onChange={(value) => onChange("footer", "mapLabel", value)}
      />
      <TextInput
        label="Copyright"
        value={footer.copyright}
        disabled={disabled}
        onChange={(value) => onChange("footer", "copyright", value)}
      />
    </EditorGroup>
  );
}

function MosqueInfoEditor({
  content,
  uploadingField,
  disabled,
  onChange,
  onUpload,
}) {
  const mosqueInfo = content.mosqueInfo;

  return (
    <EditorGroup
      title="Informasi Masjid"
      description="Ubah bagian tentang masjid, sejarah singkat, visi, misi, alamat, dan gambar."
    >
      <TextInput
        label="Eyebrow"
        value={mosqueInfo.eyebrow}
        disabled={disabled}
        onChange={(value) => onChange("mosqueInfo", "eyebrow", value)}
      />
      <TextArea
        label="Judul"
        value={mosqueInfo.title}
        disabled={disabled}
        onChange={(value) => onChange("mosqueInfo", "title", value)}
      />
      <TextArea
        label="Sejarah Singkat"
        value={mosqueInfo.description}
        disabled={disabled}
        onChange={(value) => onChange("mosqueInfo", "description", value)}
      />
      <TextArea
        label="Visi"
        value={mosqueInfo.vision}
        disabled={disabled}
        onChange={(value) => onChange("mosqueInfo", "vision", value)}
      />
      <TextArea
        label="Misi"
        value={mosqueInfo.mission}
        disabled={disabled}
        onChange={(value) => onChange("mosqueInfo", "mission", value)}
      />
      <TextInput
        label="Alamat"
        value={mosqueInfo.address}
        disabled={disabled}
        onChange={(value) => onChange("mosqueInfo", "address", value)}
      />
      <ImageUploadField
        label="Gambar Tentang Masjid"
        helper="Pilih file dari perangkat. File akan diupload ke Supabase Storage."
        value={mosqueInfo.image}
        isUploading={uploadingField === "mosqueInfo.image"}
        disabled={disabled}
        onUpload={(file) => onUpload("mosqueInfo", "image", file)}
      />
    </EditorGroup>
  );
}

function EditorGroup({ title, description, children }) {
  return (
    <div>
      <h3 className="font-heading text-2xl font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
      <div className="mt-6 space-y-4">{children}</div>
    </div>
  );
}

function TextInput({ label, value, disabled, onChange }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <input
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-[#065f46] focus:bg-white focus:ring-4 focus:ring-emerald-100"
      />
    </label>
  );
}

function TextArea({ label, value, disabled, onChange }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <textarea
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none transition focus:border-[#065f46] focus:bg-white focus:ring-4 focus:ring-emerald-100"
      />
    </label>
  );
}

function ImageUploadField({
  label,
  helper,
  value,
  isUploading,
  disabled,
  onUpload,
}) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-bold text-slate-700">{label}</p>
          <p className="mt-1 text-sm leading-6 text-slate-500">{helper}</p>
        </div>
        <label
          className={`inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-bold shadow-lg shadow-emerald-900/15 ${
            disabled
              ? "cursor-not-allowed bg-slate-300 text-slate-500"
              : "cursor-pointer bg-[#065f46] text-white"
          }`}
        >
          {isUploading ? "Mengupload..." : "Pilih Gambar"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            disabled={isUploading || disabled}
            onChange={(event) => onUpload(event.target.files?.[0])}
            className="sr-only"
          />
        </label>
      </div>
      <p className="mt-4 break-all rounded-2xl bg-white px-4 py-3 text-xs font-semibold text-slate-500">
        {value}
      </p>
    </div>
  );
}

function PortalPreview({ content }) {
  return (
    <aside className="rounded-[2rem] border border-white bg-[#0f172a] p-6 text-white shadow-xl shadow-slate-950/10 xl:sticky xl:top-28 xl:self-start">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#d4af37]">
        Preview Ringkas
      </p>
      <h3 className="mt-3 font-heading text-3xl font-bold">
        {content.hero.title}
      </h3>
      <p className="mt-4 text-sm leading-7 text-slate-300">
        {content.hero.subtitle}
      </p>
      <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs font-bold text-emerald-100">Banner</p>
        <p className="mt-2 font-heading text-xl font-bold">
          {content.banner.enabled ? content.banner.title : "Banner disembunyikan"}
        </p>
      </div>
      <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs font-bold text-emerald-100">Footer</p>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          {content.footer.address}
          <br />
          {content.footer.phone}
        </p>
      </div>
    </aside>
  );
}
