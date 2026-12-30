import { beforeEach, expect, it, vi } from "vitest";
import { formatFirebaseError, loginWithGoogle, registerWithEmail } from "./auth";

const user = { uid: "u1", email: "luz@example.com", displayName: "  Luz  " };
const popup = vi.fn();
const setDoc = vi.fn();
const updateProfile = vi.fn();

vi.mock("./clientApp", () => ({ requireFirebaseAuth: () => ({}) }));
vi.mock("firebase/auth", () => ({
  GoogleAuthProvider: class { providerId = "google.com"; },
  signInWithPopup: (...args: unknown[]) => popup(...args),
  getAdditionalUserInfo: (result: { isNewUser: boolean }) => result,
  createUserWithEmailAndPassword: () => ({ user }),
  updateProfile: (...args: unknown[]) => updateProfile(...args),
}));
vi.mock("./profileStore", () => ({
  profileStore: () => ({
    db: {},
    doc: (_db: unknown, collection: string, uid: string) => collection + "/" + uid,
    setDoc,
    serverTimestamp: () => "agora",
  }),
}));

beforeEach(() => { vi.clearAllMocks(); });

it("cria o perfil privado no primeiro acesso com Google", async () => {
  popup.mockResolvedValueOnce({ user, isNewUser: true });
  expect(await loginWithGoogle()).toBe(user);
  expect(popup).toHaveBeenCalledWith({}, expect.objectContaining({ providerId: "google.com" }));
  expect(setDoc).toHaveBeenCalledWith("users/u1", {
    displayName: "Luz", email: user.email, avatarUrl: null,
    createdAt: "agora", updatedAt: "agora",
  });
});

it("preserva o perfil e o apelido ao entrar novamente com Google", async () => {
  popup.mockResolvedValueOnce({ user, isNewUser: false });
  expect(await loginWithGoogle()).toBe(user);
  expect(setDoc).not.toHaveBeenCalled();
  expect(updateProfile).not.toHaveBeenCalled();
});

it("mantém o apelido escolhido no cadastro com e-mail", async () => {
  await registerWithEmail(user.email, "123456", "  Estrela  ");
  expect(updateProfile).toHaveBeenCalledWith(user, { displayName: "Estrela" });
  expect(setDoc).toHaveBeenCalledWith("users/u1", expect.objectContaining({
    displayName: "Estrela", email: user.email,
  }));
});

it.each(["popup-blocked", "popup-closed-by-user", "unauthorized-domain", "operation-not-allowed",
  "account-exists-with-different-credential"])("orienta a recuperação de auth/%s", (code) => {
  const error = Object.assign(new Error("Firebase: detalhe interno"), { code: "auth/" + code });
  expect(formatFirebaseError(error)).toMatch(/janela|pop-up|e-mail|outra opção/i);
});
