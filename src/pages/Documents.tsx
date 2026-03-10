import { useState, useCallback } from "react";
import { Upload, FileText, X } from "lucide-react";
import { toast } from "sonner";

interface DocFile {
  name: string;
  size: string;
  id: string;
}

const Documents = () => {
  const [files, setFiles] = useState<DocFile[]>([]);
  const [dragging, setDragging] = useState(false);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " o";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " Ko";
    return (bytes / 1048576).toFixed(1) + " Mo";
  };

  const addFiles = useCallback((fileList: FileList) => {
    const newFiles: DocFile[] = Array.from(fileList).map((f) => ({
      name: f.name,
      size: formatSize(f.size),
      id: crypto.randomUUID(),
    }));
    setFiles((prev) => [...prev, ...newFiles]);
    toast.success(`${newFiles.length} fichier(s) ajouté(s)`);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const removeFile = (id: string) => setFiles((prev) => prev.filter((f) => f.id !== id));

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <p className="text-sm text-muted-foreground">Justificatifs</p>
        <h2 className="mt-1 text-3xl font-bold text-foreground">Documents</h2>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`glass-card flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 text-center transition-all ${
          dragging ? "border-primary bg-primary/5" : "border-border"
        }`}
      >
        <Upload className={`mb-3 h-10 w-10 transition-colors ${dragging ? "text-primary" : "text-muted-foreground"}`} />
        <p className="text-sm font-medium text-foreground">
          Glissez-déposez vos fichiers ici
        </p>
        <p className="mt-1 text-xs text-muted-foreground">ou</p>
        <label className="mt-3 cursor-pointer rounded-lg border border-primary/30 bg-secondary px-5 py-2 text-sm font-medium text-primary transition-all hover:bg-primary/10">
          Parcourir
          <input
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
        </label>
      </div>

      {/* Files list */}
      {files.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">
            Fichiers ajoutés ({files.length})
          </h3>
          {files.map((f) => (
            <div key={f.id} className="glass-card flex items-center gap-3 rounded-lg px-4 py-3 animate-scale-in">
              <FileText className="h-5 w-5 text-primary" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{f.name}</p>
                <p className="text-xs text-muted-foreground">{f.size}</p>
              </div>
              <button onClick={() => removeFile(f.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Documents;
