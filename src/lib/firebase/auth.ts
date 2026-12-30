import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { requireFirebaseAuth } from "./clientApp";
import { clearLiveStore } from "./liveStore";

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const auth = requireFirebaseAuth();
  const { profileStore } = await import("./profileStore");
  const { db, doc, setDoc, serverTimestamp } = profileStore();
  const cleanName = displayName.trim();
  const cleanEmail = email.trim();

  const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  await updateProfile(credential.user, { displayName: cleanName });

  await setDoc(doc(db, "users", credential.user.uid), {
    displayName: cleanName,
    email: cleanEmail,
    avatarUrl: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return credential.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const auth = requireFirebaseAuth();
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function requestPasswordReset(email: string): Promise<void> {
  const auth = requireFirebaseAuth();
  await sendPasswordResetEmail(auth, email.trim());
}

export async function updateUserProfile(
  user: User,
  input: { displayName: string; avatarUrl?: string | null }
): Promise<void> {
  const { profileStore } = await import("./profileStore");
  const { db, doc, setDoc, serverTimestamp } = profileStore();
  const cleanName = input.displayName.trim().slice(0, 80);
  if (!cleanName) {
    throw new Error("O nome de exibição não pode ficar vazio.");
  }
  const cleanAvatar = input.avatarUrl?.trim() ? input.avatarUrl.trim() : null;

  if (cleanAvatar && cleanAvatar.length > 1000) throw new Error("A URL do avatar excede 1000 caracteres.");

  await updateProfile(user, {
    displayName: cleanName,
    photoURL: cleanAvatar ?? "",
  });

  await setDoc(
    doc(db, "users", user.uid),
    {
      displayName: cleanName,
      avatarUrl: cleanAvatar,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function logoutUser(): Promise<void> {
  clearLiveStore();
  const auth = requireFirebaseAuth();
  await signOut(auth);
}

export function formatFirebaseError(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code?: unknown }).code);
    switch (code) {
      case "auth/invalid-credential":
      case "auth/user-not-found":
      case "auth/wrong-password":
        return "E-mail ou senha incorretos.";
      case "auth/email-already-in-use":
        return "Este e-mail já está cadastrado.";
      case "auth/weak-password":
        return "A senha deve ter pelo menos 6 caracteres.";
      case "auth/invalid-email":
        return "Formato de e-mail inválido.";
      case "auth/too-many-requests":
        return "Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.";
      case "permission-denied":
        return "Você não tem permissão para fazer isso.";
      case "auth/network-request-failed":
      case "unavailable":
        return "Não foi possível conectar. Confira sua conexão e tente novamente.";
      case "auth/operation-not-allowed":
        return "Este método de acesso está indisponível.";
      case "auth/user-disabled":
        return "O acesso a esta conta foi desativado.";
      default:
        if (code.startsWith("auth/")) return "Falha ao acessar sua conta. Tente novamente.";
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Ocorreu um erro inesperado. Tente novamente.";
}
