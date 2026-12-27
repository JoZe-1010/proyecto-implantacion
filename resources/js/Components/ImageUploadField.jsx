import { useEffect, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';

export default function ImageUploadField({ label = 'Fotografía', existingPath = null, onChange, error }) {
    const [preview, setPreview] = useState(existingPath ? `/storage/${existingPath}` : null);

    useEffect(() => {
        setPreview(existingPath ? `/storage/${existingPath}` : null);
    }, [existingPath]);

    const handleFile = (e) => {
        const file = e.target.files?.[0] || null;
        if (!file) return;
        const url = URL.createObjectURL(file);
        setPreview(url);
        onChange(file);
    };

    const clear = () => {
        setPreview(null);
        onChange(null);
    };

    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {label}
            </label>
            <div className="flex items-center gap-4">
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                    {preview ? (
                        <>
                            <img src={preview} alt="Vista previa" className="h-full w-full object-cover" />
                            <button
                                type="button"
                                onClick={clear}
                                aria-label="Quitar vista previa"
                                className="absolute top-1 right-1 rounded-full bg-slate-900/75 p-0.5 text-white hover:bg-slate-900"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </>
                    ) : (
                        <ImagePlus className="h-6 w-6 text-slate-400" />
                    )}
                </div>
                <div className="flex-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                        <span>Seleccionar archivo</span>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleFile}
                            className="sr-only"
                        />
                    </label>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        JPG, PNG o WEBP · Máximo 3 MB
                    </p>
                </div>
            </div>
            {error && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{error}</p>}
        </div>
    );
}
