"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import type { Loan } from "@/types";
import { Loader2, Eraser } from "lucide-react";

/**
 * Formulaire d'enregistrement du retour d'un matériel emprunté.
 * Capture une signature simple via <canvas> (souris ou tactile),
 * convertie en image base64 stockée dans Loan.signatureUrl.
 */
export default function LoanReturnModal({
  open,
  onClose,
  onSuccess,
  loan,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  loan: Loan | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [returnedAt, setReturnedAt] = useState(new Date().toISOString().slice(0, 10));

  function getCoords(e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) {
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      const touch = e.touches[0];
      return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
    }
    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  }

  function startDrawing(e: React.MouseEvent | React.TouchEvent) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawing.current = true;
    const ctx = canvas.getContext("2d");
    const { x, y } = getCoords(e, canvas);
    ctx?.beginPath();
    ctx?.moveTo(x, y);
  }

  function draw(e: React.MouseEvent | React.TouchEvent) {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { x, y } = getCoords(e, canvas);
    if (ctx) {
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#0F62FE";
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    setHasSignature(true);
  }

  function stopDrawing() {
    drawing.current = false;
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!loan) return;
    setSubmitting(true);

    const signatureUrl = hasSignature ? canvasRef.current?.toDataURL("image/png") : undefined;

    const res = await fetch(`/api/loans/${loan.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ returnedAt, signatureUrl }),
    });

    setSubmitting(false);

    if (!res.ok) {
      toast.error("Impossible d'enregistrer le retour.");
      return;
    }

    toast.success("Retour enregistré. Le matériel est de nouveau disponible.");
    onSuccess();
    onClose();
  }

  if (!loan) return null;

  return (
    <Modal open={open} onClose={onClose} title="Enregistrer un retour">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl bg-surface-muted p-3 text-sm dark:bg-white/5">
          <p className="font-medium text-slate-800 dark:text-slate-100">{loan.material.name}</p>
          <p className="text-slate-500 dark:text-slate-400">
            Emprunté par {loan.employee.firstName} {loan.employee.lastName}
          </p>
        </div>

        <div>
          <label className="label-field">Date de retour réelle *</label>
          <input
            type="date"
            required
            value={returnedAt}
            onChange={(e) => setReturnedAt(e.target.value)}
            className="input-field"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="label-field mb-0">Signature</label>
            <button type="button" onClick={clearSignature} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600">
              <Eraser size={12} /> Effacer
            </button>
          </div>
          <canvas
            ref={canvasRef}
            width={440}
            height={140}
            className="w-full touch-none rounded-xl border border-dashed border-surface-border bg-white dark:border-dark-border dark:bg-dark-surface"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
          />
          <p className="mt-1 text-xs text-slate-400">Signez ci-dessus avec la souris ou le doigt.</p>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Annuler
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting && <Loader2 size={16} className="animate-spin" />}
            Confirmer le retour
          </button>
        </div>
      </form>
    </Modal>
  );
}
