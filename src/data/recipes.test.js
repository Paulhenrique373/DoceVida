import { getOfficialRecipe, getRecipeRecord, getSuggestedRecipe, recipeCatalog, recipeCatalogStats } from "./recipes";

describe("base de receitas da DoceVida", () => {
  test("mantém os 11 produtos do catálogo", () => {
    expect(recipeCatalog).toHaveLength(11);
    expect(recipeCatalogStats.totalProducts).toBe(11);
  });

  test("as 11 receitas estão confirmadas", () => {
    expect(recipeCatalogStats.suggestedRecipes).toBe(11);
    expect(recipeCatalogStats.confirmedOfficialRecipes).toBe(11);
    expect(recipeCatalogStats.pendingOfficialRecipes).toBe(0);
  });

  test("a ficha pública mostra só nomes de ingredientes e alergênicos, sem quantidades", () => {
    const official = getOfficialRecipe("doce-de-ninho");
    expect(official.ingredients.map((i) => i.name)).toContain("Leite condensado");
    expect(official.ingredients.every((i) => i.quantity === undefined)).toBe(true);
    expect(official.allergens).toEqual(expect.arrayContaining(["leite"]));
    expect(getSuggestedRecipe("doce-de-ninho")).not.toBeNull();
  });

  test("permite localizar fichas pelo id do produto", () => {
    expect(getRecipeRecord("cookie-caseiro").productName).toBe("Cookie Caseiro");
    expect(getRecipeRecord("produto-inexistente")).toBeNull();
  });
});
