"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Capsule = {
  id: string;
  message: string;
  images: string[];
  createdAt: string;
};

const STORAGE_KEY = "time-capsules";

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Dosya okunamadi."));
    reader.readAsDataURL(file);
  });
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"giris" | "kapsuller">("giris");
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [message, setMessage] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved) as Capsule[];
      setCapsules(parsed);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(capsules));
  }, [capsules]);

  const previewUrls = useMemo(
    () => selectedFiles.map((file) => URL.createObjectURL(file)),
    [selectedFiles],
  );

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const onFileChange = (files: FileList | null) => {
    setError("");
    if (!files) {
      setSelectedFiles([]);
      return;
    }
    const fileArray = Array.from(files);
    if (fileArray.length > 5) {
      setError("En fazla 5 gorsel yukleyebilirsin.");
      return;
    }

    const allowed = ["image/jpeg", "image/png"];
    const hasInvalid = fileArray.some((file) => !allowed.includes(file.type));
    if (hasInvalid) {
      setError("Sadece JPG ve PNG dosyalari destekleniyor.");
      return;
    }

    setSelectedFiles(fileArray);
  };

  const saveCapsule = async () => {
    setError("");
    if (!message.trim()) {
      setError("Lutfen bir metin mesaji yaz.");
      return;
    }
    if (selectedFiles.length === 0) {
      setError("Lutfen en az 1 gorsel sec.");
      return;
    }

    setSaving(true);
    try {
      const imageData = await Promise.all(selectedFiles.map(fileToDataUrl));
      const newCapsule: Capsule = {
        id: crypto.randomUUID(),
        message: message.trim(),
        images: imageData,
        createdAt: new Date().toISOString(),
      };

      setCapsules((prev) => [newCapsule, ...prev]);
      setMessage("");
      setSelectedFiles([]);
    } catch {
      setError("Kapsul kaydedilirken bir hata olustu.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 py-8 text-slate-100 md:px-8">
      <header className="rounded-2xl border border-cyan-200/20 bg-slate-950/70 p-5">
        <h1 className="text-2xl md:text-3xl">Time Capsule</h1>
        <p className="mt-2 text-sm text-slate-300/85">
          Gelecege acilacak kapsullerini olustur ve tek panelden yonet.
        </p>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("giris")}
            className={`rounded-full px-4 py-2 text-sm transition ${
              activeTab === "giris"
                ? "bg-cyan-300/30 text-cyan-100"
                : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            Giris
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("kapsuller")}
            className={`rounded-full px-4 py-2 text-sm transition ${
              activeTab === "kapsuller"
                ? "bg-cyan-300/30 text-cyan-100"
                : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            Kapsuller
          </button>
        </div>
      </header>

      {activeTab === "giris" ? (
        <section className="mt-5 rounded-2xl border border-cyan-200/20 bg-slate-900/50 p-6">
          <h2 className="text-xl">Sade Giris</h2>
          <p className="mt-3 max-w-2xl font-mono text-sm leading-7 text-slate-300">
            Kapsuller sekmesine gecerek en fazla 5 adet JPG/PNG gorsel ve bir
            mesajla yeni kapsul olusturabilirsin.
          </p>
        </section>
      ) : (
        <section className="mt-5 space-y-5">
          <div className="rounded-2xl border border-cyan-200/20 bg-slate-950/70 p-5">
            <h2 className="text-lg">Kapsul Olustur</h2>

            <label
              className="mt-4 block text-sm text-slate-200"
              htmlFor="images"
            >
              Gorseller (en fazla 5 adet JPG/PNG)
            </label>
            <input
              id="images"
              type="file"
              accept="image/png,image/jpeg"
              multiple
              className="mt-2 w-full rounded-xl border border-cyan-200/25 bg-slate-900/70 p-3 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-cyan-300/30 file:px-3 file:py-1.5 file:text-cyan-100"
              onChange={(event) => onFileChange(event.target.files)}
            />

            {previewUrls.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
                {previewUrls.map((url) => (
                  <Image
                    key={url}
                    src={url}
                    alt="Secilen gorsel"
                    width={320}
                    height={240}
                    unoptimized
                    className="h-24 w-full rounded-xl border border-cyan-200/20 object-cover"
                  />
                ))}
              </div>
            )}

            <label
              className="mt-4 block text-sm text-slate-200"
              htmlFor="message"
            >
              Metin Mesaji
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              className="mt-2 w-full rounded-xl border border-cyan-200/25 bg-slate-900/70 p-3 text-sm outline-none transition focus:border-cyan-300/45"
              placeholder="Gelecekte acilacak mesajini yaz..."
            />

            {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}

            <button
              type="button"
              onClick={saveCapsule}
              disabled={saving}
              className="mt-4 rounded-full bg-cyan-300/30 px-5 py-2 text-sm text-cyan-100 transition hover:bg-cyan-300/40 disabled:opacity-50"
            >
              {saving ? "Kaydediliyor..." : "Kaydet"}
            </button>
          </div>

          <div className="rounded-2xl border border-cyan-200/20 bg-slate-900/55 p-5">
            <h3 className="text-lg">Olusturulan Kapsuller</h3>

            {capsules.length === 0 ? (
              <p className="mt-3 font-mono text-sm text-slate-300">
                Henuz kapsul yok. Yukaridaki formdan ilk kapsulunu olustur.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {capsules.map((capsule) => (
                  <article
                    key={capsule.id}
                    className="rounded-xl border border-cyan-200/20 bg-slate-950/55 p-4"
                  >
                    <p className="text-xs text-cyan-100/75">
                      {new Date(capsule.createdAt).toLocaleString("tr-TR")}
                    </p>
                    <p className="mt-2 font-mono text-sm leading-7 text-slate-200">
                      {capsule.message}
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">
                      {capsule.images.map((img, index) => (
                        <Image
                          key={`${capsule.id}-${index}`}
                          src={img}
                          alt={`Kapsul gorseli ${index + 1}`}
                          width={320}
                          height={240}
                          unoptimized
                          className="h-24 w-full rounded-lg border border-cyan-200/20 object-cover"
                        />
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
