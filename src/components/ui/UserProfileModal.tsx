"use client";

import type { User } from "firebase/auth";
import { useState, type FormEvent } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError, updateUserProfile } from "@/lib/firebase/auth";

export function UserProfileModal({ user, onClose }: { user: User; onClose: () => void }) {
  const { pushToast } = useToast();
  const [profileName, setProfileName] = useState(user.displayName || user.email?.split("@")[0] || "");
  const [profileAvatar, setProfileAvatar] = useState<string | null>(user.photoURL || null);
  const [savingProfile, setSavingProfile] = useState(false);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateUserProfile(user, {
        displayName: profileName,
        avatarUrl: profileAvatar,
      });
      pushToast({ title: "Perfil atualizado!", variant: "success" });
      onClose();
    } catch (err) {
      pushToast({
        title: "Erro ao atualizar perfil",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Seu Perfil"
      subtitle="Atualize seu nome de exibição e avatar nas mesas."
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="profile-form"
            disabled={savingProfile || !profileName.trim()}
            className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {savingProfile ? "Salvando..." : "Salvar perfil"}
          </button>
        </div>
      }
    >
      <form id="profile-form" onSubmit={handleSaveProfile} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="profile-name" className="block text-xs font-medium text-[var(--text-secondary)]">
            Nome de Exibição *
          </label>
          <input
            id="profile-name"
            type="text"
            required
            maxLength={80}
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
        <ImageUpload
          label="Avatar do Usuário"
          value={profileAvatar}
          onChange={setProfileAvatar}
          placeholder="Cole uma URL ou envie via Cloudinary"
          showPreview
          aspect={1}
        />
      </form>
    </Modal>
  );
}
