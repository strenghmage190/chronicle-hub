import { expect, it } from "vitest";
import { authDestination } from "./authDestination";

it("carrega a ficha, a consulta e a seção entre login e cadastro", () => {
  const next = "/c/mesa/characters/ficha?aba=notas#historia";
  expect(authDestination(new URLSearchParams({next}))).toEqual({
    target: next, suffix: "?next=" + encodeURIComponent(next),
  });
  expect(authDestination(new URLSearchParams({next, invite:" A B "})).target).toBe("/campaigns?invite=A%20B");
});

it("aceita apenas destinos internos de campanha", () => {
  for (const next of ["//exemplo.org", "https://exemplo.org/c/m", "/c/../login", "/c/m/../../login", "/register", "/c/"]) {
    expect(authDestination(new URLSearchParams({next}))).toEqual({target:"/campaigns", suffix:""});
  }
});
