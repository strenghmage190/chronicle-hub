import {
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { requireFirebaseAuth } from "./clientApp";
import { clearLiveStore } from "./liveStore";

async function createProfile(user: User, displayName: string, email: string) {
  const { profileStore } = await import("./profileStore");
  const { db, doc, setDoc, serverTimestamp } = profileStore();
  await setDoc(doc(db, "users", user.uid), {
    displayName,
    email,
    avatarUrl: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const auth = requireFirebaseAuth();
  const cleanName = displayName.trim().slice(0, 80);
  const cleanEmail = email.trim();

  const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  await updateProfile(credential.user, { displayName: cleanName });

  await createProfile(credential.user, cleanName, cleanEmail);

  return credential.user;
}

export async function loginWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(requireFirebaseAuth(), new GoogleAuthProvider());
  const { user } = credential;
  if (getAdditionalUserInfo(credential)?.isNewUser && user.email) {
    const name = user.displayName?.trim() || "Membro da Mesa";
    await createProfile(user, name.slice(0, 80), user.email);
  }
  return user;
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
      case "auth/account-exists-with-different-credential":
        return "Este e-mail já tem uma conta. Entre com o método que usou no cadastro.";
      case "auth/popup-blocked":
        return "Permita pop-ups neste site e tente entrar com o Google novamente.";
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        return "A janela do Google foi fechada. Tente novamente quando quiser.";
      case "auth/unauthorized-domain":
      case "auth/operation-not-supported-in-this-environment":
        return "O Google está indisponível neste endereço. Abra o site no navegador ou entre com e-mail.";
      case "auth/operation-not-allowed":
        return "Esta forma de acesso está indisponível. Tente outra opção.";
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
